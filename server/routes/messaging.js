import express from 'express';
import crypto from 'node:crypto';
import { db } from '../db.js';
import { requireUser } from '../middleware/userAuth.js';
import { hasAccess } from '../services/subscriptionAccess.js';

const router = express.Router();

const ONLINE_WINDOW_MS = 2 * 60 * 1000; // 2 minutes active heartbeat window

// Prevent stale HTTP caching on real-time messaging & presence endpoints
router.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  next();
});

function isUserOnline(userRow) {
  if (!userRow || userRow.presence_visible === 0) return false;
  const lastActive = Number(userRow.last_active_at || 0);
  if (Date.now() - lastActive > ONLINE_WINDOW_MS) return false;
  const activeSession = db
    .prepare('SELECT id FROM user_sessions WHERE user_id = ? AND active = 1 LIMIT 1')
    .get(userRow.id);
  return Boolean(activeSession);
}

// 1. Heartbeat for Online Presence & Last Seen
router.post('/heartbeat', requireUser, (req, res) => {
  const now = Date.now();
  db.prepare('UPDATE users SET last_active_at = ? WHERE id = ?').run(now, req.user.id);
  res.json({ ok: true, lastActiveAt: now });
});

// 2. List all Conversations for the logged-in user (permanent history + unread + presence)
router.get('/conversations', requireUser, (req, res) => {
  const myId = req.user.id;
  db.prepare('UPDATE users SET last_active_at = ? WHERE id = ?').run(Date.now(), myId);

  const msgs = db
    .prepare(`
      SELECT * FROM user_messages
      WHERE from_user_id = ? OR to_profile_id = ?
      ORDER BY created_at DESC
    `)
    .all(myId, myId);

  const peerMap = new Map();
  for (const m of msgs) {
    const peerId = m.from_user_id === myId ? m.to_profile_id : m.from_user_id;
    if (!peerMap.has(peerId)) {
      const peerUser = db.prepare('SELECT * FROM users WHERE id = ?').get(peerId);
      const unread = msgs.filter(
        (x) => x.from_user_id === peerId && x.to_profile_id === myId && !x.read_at
      ).length;
      peerMap.set(peerId, {
        id: `conv-${peerId}`,
        profileId: peerId,
        name: peerUser?.full_name || (m.from_user_id === peerId ? m.sender_name : '') || 'Member',
        avatar: peerUser?.avatar_url || (m.from_user_id === peerId ? m.sender_avatar : '') || '',
        verified: Boolean(peerUser?.verified_badge),
        online: isUserOnline(peerUser),
        lastSeenAt: peerUser?.last_active_at || null,
        lastMessage: m.text,
        lastMessageAt: m.created_at,
        unread,
      });
    }
  }

  res.json({ conversations: Array.from(peerMap.values()) });
});

// 3. Get Message History with a peer (supports pagination, never expires 10m/1h+ history)
router.get('/messages/:peerId', requireUser, (req, res) => {
  const myId = req.user.id;
  const { peerId } = req.params;
  const limit = Math.min(100, Math.max(10, Number(req.query.limit) || 40));
  const before = req.query.before ? Number(req.query.before) : null;

  const peerUser = db.prepare('SELECT * FROM users WHERE id = ?').get(peerId);

  // Mark incoming messages from peer as read
  const now = Date.now();
  db.prepare(`
    UPDATE user_messages SET read_at = ?
    WHERE from_user_id = ? AND to_profile_id = ? AND read_at IS NULL
  `).run(now, peerId, myId);

  const rows = before
    ? db
        .prepare(`
          SELECT m.*, u.full_name AS db_sender_name, u.avatar_url AS db_sender_avatar
          FROM user_messages m
          LEFT JOIN users u ON m.from_user_id = u.id
          WHERE ((m.from_user_id = ? AND m.to_profile_id = ?) OR (m.from_user_id = ? AND m.to_profile_id = ?))
            AND m.created_at < ?
          ORDER BY m.created_at DESC
          LIMIT ?
        `)
        .all(myId, peerId, peerId, myId, before, limit)
    : db
        .prepare(`
          SELECT m.*, u.full_name AS db_sender_name, u.avatar_url AS db_sender_avatar
          FROM user_messages m
          LEFT JOIN users u ON m.from_user_id = u.id
          WHERE (m.from_user_id = ? AND m.to_profile_id = ?) OR (m.from_user_id = ? AND m.to_profile_id = ?)
          ORDER BY m.created_at DESC
          LIMIT ?
        `)
        .all(myId, peerId, peerId, myId, limit);

  const ordered = rows.reverse().map((m) => ({
    id: m.id,
    senderId: m.from_user_id === myId ? 'me' : m.from_user_id,
    senderName: m.db_sender_name || m.sender_name || 'Member',
    senderAvatar: m.db_sender_avatar || m.sender_avatar || '',
    text: m.text,
    createdAt: m.created_at,
    readAt: m.read_at,
  }));

  res.json({
    peer: peerUser
      ? {
          id: peerUser.id,
          name: peerUser.full_name,
          avatar: peerUser.avatar_url || '',
          verified: Boolean(peerUser.verified_badge),
          online: isUserOnline(peerUser),
          lastSeenAt: peerUser.last_active_at || null,
        }
      : null,
    messages: ordered,
    hasMore: rows.length === limit,
  });
});

// 4. Send Message (enforces Chat Access permission + persists permanently + creates Notification)
router.post('/messages', requireUser, (req, res) => {
  if (!hasAccess(req.user.id, 'personalChat')) {
    return res.status(403).json({
      error: 'Personal chat is disabled on your current membership plan. Upgrade to initiate chat.',
    });
  }
  const { toProfileId, text, clientMsgId } = req.body || {};
  if (!toProfileId || !text?.trim()) {
    return res.status(400).json({ error: 'Recipient and message text are required' });
  }

  const now = Date.now();
  const id = clientMsgId || `msg-${now}-${crypto.randomBytes(4).toString('hex')}`;

  // Duplicate prevention
  const dup = db.prepare('SELECT * FROM user_messages WHERE id = ?').get(id);
  if (dup) {
    return res.json({
      message: {
        id: dup.id,
        senderId: 'me',
        senderName: req.user.full_name,
        senderAvatar: req.user.avatar_url || '',
        text: dup.text,
        createdAt: dup.created_at,
        readAt: dup.read_at,
      },
    });
  }

  db.prepare(`
    INSERT INTO user_messages (id, from_user_id, to_profile_id, sender_name, sender_avatar, text, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(id, req.user.id, toProfileId, req.user.full_name, req.user.avatar_url || '', text.trim(), now);

  db.prepare('UPDATE users SET last_active_at = ? WHERE id = ?').run(now, req.user.id);

  // Create real persistent notification for recipient
  db.prepare(`
    INSERT INTO user_notifications (id, user_id, type, title, message, read, created_at)
    VALUES (?, ?, 'message', ?, ?, 0, ?)
  `).run(
    `ntf-${now}-${crypto.randomBytes(3).toString('hex')}`,
    toProfileId,
    `New Message from ${req.user.full_name}`,
    text.trim().slice(0, 120),
    now
  );

  // Dispatch external Expo Push Notification if recipient has a registered device token
  sendExpoPush(toProfileId, `New Message from ${req.user.full_name}`, text.trim().slice(0, 120), {
    type: 'message',
    peerId: req.user.id,
  }).catch(() => {});

  res.status(201).json({
    message: {
      id,
      senderId: 'me',
      senderName: req.user.full_name,
      senderAvatar: req.user.avatar_url || '',
      text: text.trim(),
      createdAt: now,
      readAt: null,
    },
  });
});

// 5. Persistent Notifications API
router.get('/notifications', requireUser, (req, res) => {
  const rows = db
    .prepare('SELECT * FROM user_notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50')
    .all(req.user.id);
  res.json({
    notifications: rows.map((n) => ({
      id: n.id,
      type: n.type,
      title: n.title,
      message: n.message,
      read: Boolean(n.read),
      createdAt: n.created_at,
    })),
  });
});

router.post('/notifications/read-all', requireUser, (req, res) => {
  db.prepare('DELETE FROM user_notifications WHERE user_id = ?').run(req.user.id);
  res.json({ ok: true });
});

router.delete('/notifications/:id', requireUser, (req, res) => {
  db.prepare('DELETE FROM user_notifications WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  res.json({ ok: true });
});

async function sendExpoPush(userId, title, body, data = {}) {
  const row = db.prepare('SELECT expo_push_token FROM users WHERE id = ?').get(userId);
  const token = row?.expo_push_token;
  if (!token || !String(token).startsWith('ExponentPushToken[')) return;
  await fetch('https://exp.host/--/api/v2/push/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      to: token,
      sound: 'default',
      title,
      body,
      data,
    }),
  });
}

// 6. Register Expo Push Notification Token from Mobile App
router.post('/push-token', requireUser, (req, res) => {
  const { expoPushToken } = req.body || {};
  if (!expoPushToken) return res.status(400).json({ error: 'expoPushToken is required' });
  db.prepare('UPDATE users SET expo_push_token = ? WHERE id = ?').run(String(expoPushToken).trim(), req.user.id);
  res.json({ ok: true });
});

export default router;
