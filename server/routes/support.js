import express from 'express';
import crypto from 'node:crypto';
import multer from 'multer';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { db, logAudit } from '../db.js';
import { requireUser } from '../middleware/userAuth.js';
import { requireAdmin } from '../middleware/auth.js';
import { decryptSecret } from '../crypto.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

db.exec(`
  CREATE TABLE IF NOT EXISTS support_tickets (
    id TEXT PRIMARY KEY,
    user_id TEXT DEFAULT '',
    member_id TEXT DEFAULT '',
    customer_name TEXT DEFAULT '',
    customer_phone TEXT DEFAULT '',
    customer_email TEXT DEFAULT '',
    category TEXT NOT NULL DEFAULT 'General',
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    order_id TEXT DEFAULT '',
    status TEXT NOT NULL DEFAULT 'Submitted',
    priority TEXT NOT NULL DEFAULT 'Normal',
    assigned_to TEXT DEFAULT '',
    reply TEXT DEFAULT '',
    reopen_reason TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS support_messages (
    id TEXT PRIMARY KEY,
    ticket_id TEXT NOT NULL,
    sender_role TEXT NOT NULL,
    sender_id TEXT DEFAULT '',
    sender_name TEXT DEFAULT '',
    message TEXT NOT NULL DEFAULT '',
    attachment_url TEXT DEFAULT '',
    is_read INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS support_attachments (
    id TEXT PRIMARY KEY,
    ticket_id TEXT NOT NULL,
    message_id TEXT DEFAULT '',
    uploader_id TEXT DEFAULT '',
    file_url TEXT NOT NULL,
    file_name TEXT DEFAULT '',
    file_type TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS support_internal_notes (
    id TEXT PRIMARY KEY,
    ticket_id TEXT NOT NULL,
    admin_email TEXT NOT NULL,
    note TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS support_status_history (
    id TEXT PRIMARY KEY,
    ticket_id TEXT NOT NULL,
    old_status TEXT DEFAULT '',
    new_status TEXT NOT NULL,
    changed_by TEXT DEFAULT '',
    reason TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS support_notifications (
    id TEXT PRIMARY KEY,
    recipient_role TEXT NOT NULL,
    user_id TEXT DEFAULT '',
    ticket_id TEXT NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    is_read INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

function ensureTicketCol(col, def) {
  const cols = db.prepare('PRAGMA table_info(support_tickets)').all().map((c) => c.name);
  if (!cols.includes(col)) db.exec(`ALTER TABLE support_tickets ADD COLUMN ${col} ${def}`);
}
ensureTicketCol('user_id', "TEXT DEFAULT ''");
ensureTicketCol('member_id', "TEXT DEFAULT ''");
ensureTicketCol('customer_name', "TEXT DEFAULT ''");
ensureTicketCol('customer_phone', "TEXT DEFAULT ''");
ensureTicketCol('customer_email', "TEXT DEFAULT ''");
ensureTicketCol('category', "TEXT NOT NULL DEFAULT 'General'");
ensureTicketCol('subject', "TEXT NOT NULL DEFAULT ''");
ensureTicketCol('message', "TEXT NOT NULL DEFAULT ''");
ensureTicketCol('order_id', "TEXT DEFAULT ''");
ensureTicketCol('status', "TEXT NOT NULL DEFAULT 'Submitted'");
ensureTicketCol('priority', "TEXT NOT NULL DEFAULT 'Normal'");
ensureTicketCol('assigned_to', "TEXT DEFAULT ''");
ensureTicketCol('reply', "TEXT DEFAULT ''");
ensureTicketCol('reopen_reason', "TEXT DEFAULT ''");
ensureTicketCol('created_at', "TEXT NOT NULL DEFAULT ''");
ensureTicketCol('updated_at', "TEXT NOT NULL DEFAULT ''");

async function uploadAttachmentToS3OrBase64(file, ticketId) {
  const awsRow = db.prepare("SELECT * FROM api_keys WHERE provider = 'aws_s3' AND active = 1 LIMIT 1").get();
  const accessKeyId = awsRow?.key_id || process.env.AWS_ACCESS_KEY_ID;
  const secretAccessKey = awsRow ? decryptSecret(awsRow.encrypted_secret) : process.env.AWS_SECRET_ACCESS_KEY;
  const region = process.env.AWS_REGION || 'ap-south-2';
  const bucket = process.env.AWS_S3_BUCKET || 'sweetsoul';
  if (accessKeyId && secretAccessKey) {
    try {
      const key = `support-attachments/${ticketId}/${Date.now()}-${file.originalname.replace(/\s+/g, '_')}`;
      const s3 = new S3Client({ region, credentials: { accessKeyId, secretAccessKey } });
      await s3.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: file.buffer, ContentType: file.mimetype }));
      return `https://${bucket}.s3.${region}.amazonaws.com/${key}`;
    } catch {
      // fall back to data URI
    }
  }
  return `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
}

function pushSupportNotification({ recipientRole, userId = '', ticketId, title, message }) {
  const id = `sn-${crypto.randomBytes(6).toString('hex')}`;
  db.prepare(`
    INSERT INTO support_notifications (id, recipient_role, user_id, ticket_id, title, message)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(id, recipientRole, userId, ticketId, title, message);

  if (recipientRole === 'customer' && userId) {
    try {
      db.prepare(`
        INSERT INTO user_notifications (id, user_id, title, message, type)
        VALUES (?, ?, ?, ?, 'System')
      `).run(`un-${crypto.randomBytes(6).toString('hex')}`, userId, title, message);
    } catch { /* ignore if table differs */ }

    try {
      const u = db.prepare('SELECT expo_push_token FROM users WHERE id = ?').get(userId);
      if (u?.expo_push_token) {
        fetch('https://exp.host/--/api/v2/push/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: u.expo_push_token,
            sound: 'default',
            title,
            body: message,
            data: { type: 'support', ticketId },
          }),
        }).catch(() => {});
      }
    } catch { /* ignore push error */ }
  }
}

/* -------------------------------------------------------------------------- */
/* CUSTOMER ENDPOINTS (Authenticated Customer Only)                           */
/* -------------------------------------------------------------------------- */

router.get('/my-complaints', requireUser, (req, res) => {
  const tickets = db
    .prepare('SELECT * FROM support_tickets WHERE user_id = ? ORDER BY updated_at DESC, created_at DESC')
    .all(req.user.id);
  const unreadNotifs = db
    .prepare("SELECT * FROM support_notifications WHERE recipient_role = 'customer' AND user_id = ? AND is_read = 0 ORDER BY created_at DESC")
    .all(req.user.id);
  res.json({ complaints: tickets, notifications: unreadNotifs });
});

router.post('/complaints', requireUser, upload.array('attachments', 4), async (req, res) => {
  const { category = 'General', subject, message, orderId = '', contactInfo = '' } = req.body || {};
  if (!subject?.trim() || !message?.trim()) {
    return res.status(400).json({ error: 'Subject and detailed description are required.' });
  }
  const id = `CMP-${Date.now().toString().slice(-6)}${Math.floor(10 + Math.random() * 89)}`;
  const custName = req.user.full_name || 'Member';
  const custPhone = contactInfo?.trim() || req.user.phone || '';
  const custEmail = req.user.email || '';

  const ticketCols = new Set(db.prepare('PRAGMA table_info(support_tickets)').all().map((c) => c.name));
  const cols = ['id', 'user_id', 'member_id', 'customer_name', 'customer_phone', 'customer_email', 'category', 'subject', 'message', 'order_id', 'status', 'updated_at'];
  const vals = [id, req.user.id, req.user.member_id || '', custName, custPhone, custEmail, category, subject.trim(), message.trim(), orderId.trim(), 'Submitted'];
  if (ticketCols.has('member_name')) { cols.push('member_name'); vals.push(custName); }
  if (ticketCols.has('email')) { cols.push('email'); vals.push(custEmail); }
  if (ticketCols.has('phone')) { cols.push('phone'); vals.push(custPhone); }
  if (ticketCols.has('messages_json')) {
    cols.push('messages_json');
    vals.push(JSON.stringify([{ sender: 'customer', text: message.trim(), timestamp: new Date().toISOString() }]));
  }
  const placeholders = cols.map((c) => (c === 'updated_at' ? "datetime('now')" : '?')).join(', ');
  db.prepare(`INSERT INTO support_tickets (${cols.join(', ')}) VALUES (${placeholders})`).run(...vals);

  db.prepare(`
    INSERT INTO support_status_history (id, ticket_id, old_status, new_status, changed_by, reason)
    VALUES (?, ?, '', 'Submitted', ?, 'Complaint submitted by customer')
  `).run(`sh-${crypto.randomBytes(6).toString('hex')}`, id, custName);

  const firstMsgId = `sm-${crypto.randomBytes(6).toString('hex')}`;
  let firstAttachmentUrl = '';
  const files = req.files || [];
  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    const url = await uploadAttachmentToS3OrBase64(f, id);
    if (i === 0) firstAttachmentUrl = url;
    db.prepare(`
      INSERT INTO support_attachments (id, ticket_id, message_id, uploader_id, file_url, file_name, file_type)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(`sa-${crypto.randomBytes(6).toString('hex')}`, id, firstMsgId, req.user.id, url, f.originalname, f.mimetype);
  }

  db.prepare(`
    INSERT INTO support_messages (id, ticket_id, sender_role, sender_id, sender_name, message, attachment_url)
    VALUES (?, ?, 'customer', ?, ?, ?, ?)
  `).run(firstMsgId, id, req.user.id, custName, message.trim(), firstAttachmentUrl);

  pushSupportNotification({
    recipientRole: 'customer',
    userId: req.user.id,
    ticketId: id,
    title: `Complaint ${id} Submitted`,
    message: `Your complaint "${subject.trim()}" has been received by Sweet Souls Support.`,
  });
  pushSupportNotification({
    recipientRole: 'admin',
    ticketId: id,
    title: `New Complaint ${id}`,
    message: `${custName} (${req.user.member_id || 'Member'}) raised: ${subject.trim()}`,
  });

  logAudit(custEmail || req.user.member_id, 'RAISE_COMPLAINT', id, subject.trim());
  const complaint = db.prepare('SELECT * FROM support_tickets WHERE id = ?').get(id);
  res.status(201).json({ ok: true, complaint });
});

router.get('/complaints/:id', requireUser, (req, res) => {
  const ticket = db.prepare('SELECT * FROM support_tickets WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!ticket) return res.status(404).json({ error: 'Complaint not found' });

  db.prepare("UPDATE support_messages SET is_read = 1 WHERE ticket_id = ? AND sender_role = 'admin'").run(ticket.id);
  db.prepare("UPDATE support_notifications SET is_read = 1 WHERE ticket_id = ? AND recipient_role = 'customer' AND user_id = ?").run(ticket.id, req.user.id);

  const messages = db.prepare('SELECT * FROM support_messages WHERE ticket_id = ? ORDER BY created_at ASC').all(ticket.id);
  const attachments = db.prepare('SELECT * FROM support_attachments WHERE ticket_id = ? ORDER BY created_at ASC').all(ticket.id);
  const history = db.prepare('SELECT * FROM support_status_history WHERE ticket_id = ? ORDER BY created_at ASC').all(ticket.id);
  res.json({ complaint: ticket, messages, attachments, history });
});

router.post('/complaints/:id/messages', requireUser, upload.single('attachment'), async (req, res) => {
  const ticket = db.prepare('SELECT * FROM support_tickets WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!ticket) return res.status(404).json({ error: 'Complaint not found' });

  const text = (req.body?.message || '').trim();
  let attachmentUrl = '';
  if (req.file) {
    attachmentUrl = await uploadAttachmentToS3OrBase64(req.file, ticket.id);
  }
  if (!text && !attachmentUrl) {
    return res.status(400).json({ error: 'Message or attachment is required' });
  }

  const msgId = `sm-${crypto.randomBytes(6).toString('hex')}`;
  db.prepare(`
    INSERT INTO support_messages (id, ticket_id, sender_role, sender_id, sender_name, message, attachment_url)
    VALUES (?, ?, 'customer', ?, ?, ?, ?)
  `).run(msgId, ticket.id, req.user.id, req.user.full_name || 'Member', text || 'Sent an attachment', attachmentUrl);

  if (attachmentUrl && req.file) {
    db.prepare(`
      INSERT INTO support_attachments (id, ticket_id, message_id, uploader_id, file_url, file_name, file_type)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(`sa-${crypto.randomBytes(6).toString('hex')}`, ticket.id, msgId, req.user.id, attachmentUrl, req.file.originalname, req.file.mimetype);
  }

  db.prepare("UPDATE support_tickets SET updated_at = datetime('now') WHERE id = ?").run(ticket.id);

  pushSupportNotification({
    recipientRole: 'admin',
    ticketId: ticket.id,
    title: req.file ? `Attachment on ${ticket.id}` : `New Reply on ${ticket.id}`,
    message: `${req.user.full_name || 'Customer'}: ${text || 'Uploaded a screenshot/attachment'}`,
  });

  const message = db.prepare('SELECT * FROM support_messages WHERE id = ?').get(msgId);
  res.status(201).json({ ok: true, message });
});

router.post('/complaints/:id/reopen', requireUser, (req, res) => {
  const ticket = db.prepare('SELECT * FROM support_tickets WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!ticket) return res.status(404).json({ error: 'Complaint not found' });
  const reason = (req.body?.reason || '').trim();
  if (!reason) return res.status(400).json({ error: 'Please provide a reason to reopen this complaint' });

  db.prepare(`
    UPDATE support_tickets SET status = 'Reopened', reopen_reason = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(reason, ticket.id);

  db.prepare(`
    INSERT INTO support_status_history (id, ticket_id, old_status, new_status, changed_by, reason)
    VALUES (?, ?, ?, 'Reopened', ?, ?)
  `).run(`sh-${crypto.randomBytes(6).toString('hex')}`, ticket.id, ticket.status, req.user.full_name || 'Customer', reason);

  db.prepare(`
    INSERT INTO support_messages (id, ticket_id, sender_role, sender_id, sender_name, message)
    VALUES (?, ?, 'customer', ?, ?, ?)
  `).run(`sm-${crypto.randomBytes(6).toString('hex')}`, ticket.id, req.user.id, req.user.full_name || 'Customer', `Reopened complaint: ${reason}`);

  pushSupportNotification({
    recipientRole: 'admin',
    ticketId: ticket.id,
    title: `Complaint ${ticket.id} Reopened`,
    message: `${req.user.full_name || 'Customer'} reopened complaint: ${reason}`,
  });

  res.json({ ok: true, complaint: db.prepare('SELECT * FROM support_tickets WHERE id = ?').get(ticket.id) });
});

router.post('/notifications/read-all', requireUser, (req, res) => {
  db.prepare("UPDATE support_notifications SET is_read = 1 WHERE recipient_role = 'customer' AND user_id = ?").run(req.user.id);
  res.json({ ok: true });
});

/* -------------------------------------------------------------------------- */
/* ADMIN ENDPOINTS (Full Complaint Management, Live Chat, Private Notes)      */
/* -------------------------------------------------------------------------- */

router.get('/admin/complaints', requireAdmin(['super_admin', 'editor', 'staff'], 'support'), (_req, res) => {
  const complaints = db.prepare('SELECT * FROM support_tickets ORDER BY updated_at DESC, created_at DESC').all();
  const notifications = db
    .prepare("SELECT * FROM support_notifications WHERE recipient_role = 'admin' AND is_read = 0 ORDER BY created_at DESC LIMIT 50")
    .all();
  res.json({ complaints, notifications });
});

router.get('/admin/complaints/:id', requireAdmin(['super_admin', 'editor', 'staff'], 'support'), (req, res) => {
  const ticket = db.prepare('SELECT * FROM support_tickets WHERE id = ?').get(req.params.id);
  if (!ticket) return res.status(404).json({ error: 'Complaint not found' });

  db.prepare("UPDATE support_messages SET is_read = 1 WHERE ticket_id = ? AND sender_role = 'customer'").run(ticket.id);
  db.prepare("UPDATE support_notifications SET is_read = 1 WHERE ticket_id = ? AND recipient_role = 'admin'").run(ticket.id);

  const messages = db.prepare('SELECT * FROM support_messages WHERE ticket_id = ? ORDER BY created_at ASC').all(ticket.id);
  const attachments = db.prepare('SELECT * FROM support_attachments WHERE ticket_id = ? ORDER BY created_at ASC').all(ticket.id);
  const notes = db.prepare('SELECT * FROM support_internal_notes WHERE ticket_id = ? ORDER BY created_at DESC').all(ticket.id);
  const history = db.prepare('SELECT * FROM support_status_history WHERE ticket_id = ? ORDER BY created_at ASC').all(ticket.id);
  res.json({ complaint: ticket, messages, attachments, notes, history });
});

router.patch('/admin/complaints/:id', requireAdmin(['super_admin', 'editor', 'staff'], 'support'), (req, res) => {
  const ticket = db.prepare('SELECT * FROM support_tickets WHERE id = ?').get(req.params.id);
  if (!ticket) return res.status(404).json({ error: 'Complaint not found' });

  const { status, assignedTo, priority, reason = '' } = req.body || {};
  const nextStatus = status ?? ticket.status;
  const nextAssigned = assignedTo ?? ticket.assigned_to;
  const nextPriority = priority ?? ticket.priority;

  db.prepare(`
    UPDATE support_tickets
    SET status = ?, assigned_to = ?, priority = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(nextStatus, nextAssigned, nextPriority, ticket.id);

  if (status && status !== ticket.status) {
    db.prepare(`
      INSERT INTO support_status_history (id, ticket_id, old_status, new_status, changed_by, reason)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(`sh-${crypto.randomBytes(6).toString('hex')}`, ticket.id, ticket.status, nextStatus, req.admin.email, reason);

    if (ticket.user_id) {
      pushSupportNotification({
        recipientRole: 'customer',
        userId: ticket.user_id,
        ticketId: ticket.id,
        title: `Complaint ${ticket.id}: ${nextStatus}`,
        message: `Your complaint "${ticket.subject}" status changed from ${ticket.status} to ${nextStatus}.`,
      });
    }
  }

  logAudit(req.admin.email, 'UPDATE_COMPLAINT', ticket.id, `Status=${nextStatus} Assigned=${nextAssigned}`);
  res.json({ complaint: db.prepare('SELECT * FROM support_tickets WHERE id = ?').get(ticket.id) });
});

router.post('/admin/complaints/:id/messages', requireAdmin(['super_admin', 'editor', 'staff'], 'support'), upload.single('attachment'), async (req, res) => {
  const ticket = db.prepare('SELECT * FROM support_tickets WHERE id = ?').get(req.params.id);
  if (!ticket) return res.status(404).json({ error: 'Complaint not found' });

  const text = (req.body?.message || '').trim();
  const nextStatus = req.body?.status || (ticket.status === 'Submitted' ? 'In Progress' : ticket.status);
  let attachmentUrl = '';
  if (req.file) {
    attachmentUrl = await uploadAttachmentToS3OrBase64(req.file, ticket.id);
  }
  if (!text && !attachmentUrl) return res.status(400).json({ error: 'Reply text or attachment required' });

  const msgId = `sm-${crypto.randomBytes(6).toString('hex')}`;
  db.prepare(`
    INSERT INTO support_messages (id, ticket_id, sender_role, sender_id, sender_name, message, attachment_url)
    VALUES (?, ?, 'admin', ?, ?, ?, ?)
  `).run(msgId, ticket.id, req.admin.email, 'Support Team', text || 'Sent an attachment', attachmentUrl);

  if (nextStatus !== ticket.status) {
    db.prepare(`
      INSERT INTO support_status_history (id, ticket_id, old_status, new_status, changed_by, reason)
      VALUES (?, ?, ?, ?, ?, 'Status updated with admin reply')
    `).run(`sh-${crypto.randomBytes(6).toString('hex')}`, ticket.id, ticket.status, nextStatus, req.admin.email);
  }

  db.prepare(`
    UPDATE support_tickets SET reply = ?, status = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(text || ticket.reply, nextStatus, ticket.id);

  if (ticket.user_id) {
    pushSupportNotification({
      recipientRole: 'customer',
      userId: ticket.user_id,
      ticketId: ticket.id,
      title: `Support Reply on ${ticket.id}`,
      message: text || 'Support Team sent you an attachment.',
    });
  }

  logAudit(req.admin.email, 'REPLY_COMPLAINT', ticket.id, text.slice(0, 80));
  const message = db.prepare('SELECT * FROM support_messages WHERE id = ?').get(msgId);
  res.status(201).json({ ok: true, message, complaint: db.prepare('SELECT * FROM support_tickets WHERE id = ?').get(ticket.id) });
});

router.post('/admin/complaints/:id/notes', requireAdmin(['super_admin', 'editor', 'staff'], 'support'), (req, res) => {
  const ticket = db.prepare('SELECT * FROM support_tickets WHERE id = ?').get(req.params.id);
  if (!ticket) return res.status(404).json({ error: 'Complaint not found' });
  const note = (req.body?.note || '').trim();
  if (!note) return res.status(400).json({ error: 'Internal note cannot be empty' });

  const id = `snote-${crypto.randomBytes(6).toString('hex')}`;
  db.prepare('INSERT INTO support_internal_notes (id, ticket_id, admin_email, note) VALUES (?, ?, ?, ?)').run(
    id,
    ticket.id,
    req.admin.email,
    note
  );
  res.status(201).json({ ok: true, note: db.prepare('SELECT * FROM support_internal_notes WHERE id = ?').get(id) });
});

router.post('/admin/notifications/read-all', requireAdmin(['super_admin', 'editor', 'staff'], 'support'), (_req, res) => {
  db.prepare("UPDATE support_notifications SET is_read = 1 WHERE recipient_role = 'admin'").run();
  res.json({ ok: true });
});

export default router;
