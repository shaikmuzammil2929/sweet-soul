import express from 'express';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { db, logAudit } from '../db.js';
import { requireUser } from '../middleware/userAuth.js';
import { requireAdmin } from '../middleware/auth.js';
import { getMobileViewQuota, getUserEffectivePlan } from '../services/subscriptionAccess.js';

const router = express.Router();

export function normalizeRelationshipLabel(profileFor) {
  const rel = String(profileFor || 'Myself').trim();
  const key = rel.toLowerCase();
  if (key === 'myself' || key === 'for myself') return 'Myself';
  if (key === 'friend') return 'Friend';
  if (key === 'relative') return 'Relative';
  if (key === 'brother' || key === 'sister') return 'Sibling';
  if (key === 'son' || key === 'daughter' || key === 'father' || key === 'mother') return 'Parent';
  if (key === 'doctor') return 'Authorized Representative';
  return rel || 'Myself';
}

export function formatProfileCreatedBy(profileFor, _gender, creatorName) {
  const label = `Profile created by ${normalizeRelationshipLabel(profileFor)}`;
  return {
    label,
    creatorName: creatorName || '',
  };
}

function getOptionalUser(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  try {
    const token = header.slice(7);
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'sweet-souls-dev-jwt-secret-9921a8f3');
    const uid = payload?.id || payload?.userId;
    if (!uid) return null;
    const user = db.prepare('SELECT * FROM users WHERE id = ? AND active = 1').get(uid);
    if (!user) return null;
    const profile = db.prepare('SELECT * FROM user_profiles WHERE user_id = ?').get(user.id) || {};
    return { user, profile };
  } catch {
    return null;
  }
}

function calcAge(dob) {
  if (!dob) return 26;
  const match = String(dob).match(/(\d{4})/);
  if (!match) return 26;
  const year = Number(match[1]);
  const age = new Date().getFullYear() - year;
  return age >= 18 && age <= 75 ? age : 26;
}

function mapDbUserToMemberProfile(row) {
  const relInfo = formatProfileCreatedBy(row.profile_for, row.gender, row.creator_name || row.full_name);
  return {
    id: row.id,
    memberId: row.member_id,
    name: row.full_name,
    age: calcAge(row.dob),
    gender: row.gender || 'Female',
    height: row.height || '5 ft 6 in',
    maritalStatus: row.marital_status || 'Never Married',
    religion: row.religion || 'Hindu',
    caste: row.caste || '',
    subCaste: row.subcaste || '',
    motherTongue: row.mother_tongue || 'Tamil',
    city: row.city || 'Hyderabad',
    state: row.state || 'Telangana',
    country: row.country || 'India',
    education: row.education || 'Graduate',
    profession: row.occupation || 'Professional',
    annualIncome: row.annual_income || '',
    familyType: row.family_type || 'Nuclear',
    familyStatus: row.family_type || 'Middle class',
    fatherOccupation: row.father_occupation || '',
    motherOccupation: row.mother_occupation || '',
    siblings: row.siblings || '',
    diet: row.diet || 'Vegetarian',
    smoking: row.smoking_habit || 'Non-Smoker',
    drinking: row.drinking_habit || 'Non-Alcoholic',
    hobbies: (() => {
      try {
        const h = JSON.parse(row.hobbies_json || '[]');
        if (Array.isArray(h) && h.length > 0) return h;
        const i = JSON.parse(row.interests_json || '[]');
        if (Array.isArray(i) && i.length > 0) return i;
        const p = JSON.parse(row.preferences_json || '{}');
        if (Array.isArray(p?.interests) && p.interests.length > 0) return p.interests;
      } catch { /* ignore */ }
      return [];
    })(),
    aboutMe: row.about_me || '',
    photos: row.avatar_url ? [row.avatar_url] : [],
    verified: Boolean(row.verified_badge),
    plan: row.plan || 'free',
    matchPercent: (() => {
      const checks = [
        Boolean(row.avatar_url),
        Boolean(row.verified_badge),
        Boolean(row.education),
        Boolean(row.occupation),
        Boolean(row.city),
        Boolean(row.about_me && String(row.about_me).trim().length > 15),
        Boolean(row.mother_tongue),
        Boolean(row.family_type),
        Boolean(row.annual_income),
        Boolean(row.hobbies_json && row.hobbies_json !== '[]'),
      ];
      const filled = checks.filter(Boolean).length;
      return Math.min(98, 50 + filled * 5);
    })(),
    phone: row.phone || '',
    profileFor: row.profile_for || 'Myself',
    creatorName: relInfo.creatorName,
    createdByLabel: relInfo.label,
    willingAnyCaste: Boolean(row.willing_any_caste),
    showInRecent: row.show_in_recent !== 0,
    profileVisible: row.profile_visible !== 0,
    createdAt: row.created_at,
  };
}

// 1. Dynamic Religions & Castes from DB
router.get('/religions', (_req, res) => {
  const religions = db.prepare('SELECT * FROM religions WHERE active = 1 ORDER BY sort_order ASC, name ASC').all();
  const castes = db.prepare('SELECT * FROM castes WHERE active = 1 ORDER BY name ASC').all();
  const list = religions.map((r) => ({
    ...r,
    castes: castes.filter((c) => c.religion_id === r.id),
  }));
  res.json({ religions: list });
});

// 2. Server-side Matching Algorithm (Recent Profiles + Search + Recommended)
router.get('/matches', (req, res) => {
  const auth = getOptionalUser(req);
  const {
    recentOnly,
    religion,
    caste,
    willingAnyCaste,
    gender,
    city,
    minAge,
    maxAge,
    query,
  } = req.query;

  const rows = db
    .prepare(`
      SELECT u.*, p.profile_for, p.creator_name, p.gender, p.dob, p.height, p.marital_status,
             p.mother_tongue, p.religion, p.caste, p.subcaste, p.willing_any_caste,
             p.show_in_recent, p.profile_visible, p.city, p.state, p.country,
             p.education, p.occupation, p.annual_income, p.father_occupation,
             p.mother_occupation, p.siblings, p.family_type, p.diet, p.smoking_habit, p.drinking_habit, p.about_me, p.preferences_json
      FROM users u
      JOIN user_profiles p ON u.id = p.user_id
      WHERE u.active = 1 AND COALESCE(p.profile_visible, 1) = 1
      ORDER BY u.created_at DESC
    `)
    .all();

  const userProfile = auth?.profile || {};
  const userWillingAnyCaste =
    willingAnyCaste !== undefined
      ? willingAnyCaste === 'true' || willingAnyCaste === '1'
      : Boolean(userProfile.willing_any_caste);

  const targetReligion = religion
    ? String(religion)
    : auth
    ? userProfile.religion || ''
    : '';

  const targetCaste = caste
    ? String(caste)
    : auth
    ? userProfile.caste || ''
    : '';

  let results = rows
    .filter((r) => !auth || r.id !== auth.user.id)
    .map(mapDbUserToMemberProfile);

  if (recentOnly === 'true' || recentOnly === '1') {
    results = results.filter((p) => p.showInRecent);
  }

  // Enforce Religion & Caste Matching Algorithm on backend
  if (targetReligion && targetReligion !== 'All') {
    results = results.filter((p) => p.religion.toLowerCase() === targetReligion.toLowerCase());
  }

  if (!userWillingAnyCaste && targetCaste && !targetCaste.toLowerCase().includes('caste no bar')) {
    results = results.filter(
      (p) =>
        p.caste.toLowerCase() === targetCaste.toLowerCase() ||
        p.caste.toLowerCase().includes('caste no bar')
    );
  }

  if (gender && gender !== 'All') {
    results = results.filter((p) => p.gender.toLowerCase() === String(gender).toLowerCase());
  }
  if (city && city !== 'All') {
    results = results.filter((p) => p.city.toLowerCase().includes(String(city).toLowerCase()));
  }
  if (minAge) results = results.filter((p) => p.age >= Number(minAge));
  if (maxAge) results = results.filter((p) => p.age <= Number(maxAge));
  if (query) {
    const q = String(query).toLowerCase();
    results = results.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.caste.toLowerCase().includes(q) ||
        p.profession.toLowerCase().includes(q)
    );
  }

  res.json({ profiles: results, willingAnyCaste: userWillingAnyCaste });
});

// 2b. Cursor-based Live Sync Endpoint (/api/sync?since=<isoTimestamp>)
router.get('/sync', (req, res) => {
  const { since } = req.query;
  const auth = getOptionalUser(req);
  const syncedAt = new Date().toISOString();

  const sql = `
    SELECT u.*, p.profile_for, p.creator_name, p.gender, p.dob, p.height, p.marital_status,
           p.mother_tongue, p.religion, p.caste, p.subcaste, p.willing_any_caste,
           p.show_in_recent, p.profile_visible, p.city, p.state, p.country,
           p.education, p.occupation, p.annual_income, p.father_occupation,
           p.mother_occupation, p.siblings, p.family_type, p.diet, p.smoking_habit, p.drinking_habit, p.about_me,
           p.hobbies_json, p.interests_json, p.preferences_json
    FROM users u
    JOIN user_profiles p ON u.id = p.user_id
    WHERE u.active = 1 AND COALESCE(p.profile_visible, 1) = 1
    ${since ? 'AND (u.updated_at >= ? OR p.updated_at >= ?)' : ''}
    ORDER BY u.updated_at DESC
  `;

  const sinceSqlite = since
    ? new Date(String(since)).toISOString().replace('T', ' ').slice(0, 19)
    : null;
  const rows = sinceSqlite ? db.prepare(sql).all(sinceSqlite, sinceSqlite) : db.prepare(sql).all();

  const profiles = rows
    .filter((r) => !auth || r.id !== auth.user.id)
    .map(mapDbUserToMemberProfile);

  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.json({ ok: true, syncedAt, profiles });
});

// 3. Shortlist (DB persisted)
router.get('/shortlist', requireUser, (req, res) => {
  const rows = db
    .prepare('SELECT target_profile_id, created_at FROM user_shortlists WHERE user_id = ? ORDER BY created_at DESC')
    .all(req.user.id);
  res.json({ shortlistIds: rows.map((r) => r.target_profile_id), items: rows });
});

router.post('/shortlist/:profileId', requireUser, (req, res) => {
  const { profileId } = req.params;
  const existing = db
    .prepare('SELECT id FROM user_shortlists WHERE user_id = ? AND target_profile_id = ?')
    .get(req.user.id, profileId);

  if (existing) {
    db.prepare('DELETE FROM user_shortlists WHERE id = ?').run(existing.id);
    return res.json({ shortlisted: false, profileId });
  }
  db.prepare('INSERT INTO user_shortlists (id, user_id, target_profile_id) VALUES (?, ?, ?)').run(
    `sh-${crypto.randomBytes(6).toString('hex')}`,
    req.user.id,
    profileId
  );
  res.json({ shortlisted: true, profileId });
});

// 4. Saved Searches (DB persisted)
router.get('/saved-searches', requireUser, (req, res) => {
  const rows = db
    .prepare('SELECT * FROM user_saved_searches WHERE user_id = ? ORDER BY created_at DESC')
    .all(req.user.id);
  res.json({
    savedSearches: rows.map((r) => ({
      id: r.id,
      name: r.name,
      summary: r.summary,
      filters: JSON.parse(r.filters_json || '{}'),
      createdAt: r.created_at,
    })),
  });
});

router.post('/saved-searches', requireUser, (req, res) => {
  const { name, summary = '', filters = {} } = req.body || {};
  if (!name) return res.status(400).json({ error: 'Search name is required' });
  const id = `ss-${crypto.randomBytes(6).toString('hex')}`;
  db.prepare(
    'INSERT INTO user_saved_searches (id, user_id, name, summary, filters_json) VALUES (?, ?, ?, ?, ?)'
  ).run(id, req.user.id, name, summary, JSON.stringify(filters));
  res.status(201).json({
    savedSearch: { id, name, summary, filters, createdAt: new Date().toISOString() },
  });
});

router.delete('/saved-searches/:id', requireUser, (req, res) => {
  db.prepare('DELETE FROM user_saved_searches WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  res.json({ ok: true });
});

// 5. Recently Viewed Profiles (DB persisted)
router.get('/viewed', requireUser, (req, res) => {
  const rows = db
    .prepare('SELECT target_profile_id, viewed_at FROM user_viewed_profiles WHERE user_id = ? ORDER BY viewed_at DESC LIMIT 30')
    .all(req.user.id);
  res.json({ viewedIds: rows.map((r) => r.target_profile_id), items: rows });
});

router.post('/viewed/:profileId', requireUser, (req, res) => {
  const { profileId } = req.params;
  const planInfo = getUserEffectivePlan(req.user.id);
  if (planInfo.freeExpired) {
    return res.status(403).json({
      error: 'Your 7-day Free Soul trial has expired. Please upgrade to continue viewing profiles.',
      code: 'FREE_PLAN_EXPIRED',
      upgradeRequired: true,
    });
  }
  const existing = db
    .prepare('SELECT id FROM user_viewed_profiles WHERE user_id = ? AND target_profile_id = ?')
    .get(req.user.id, profileId);
  if (!existing && planInfo.profileViewLimit > 0 && planInfo.profileViewsUsed >= planInfo.profileViewLimit) {
    return res.status(403).json({
      error: `Free Soul limit reached (${planInfo.profileViewLimit} profiles). Upgrade your membership to view unlimited profiles.`,
      code: 'PROFILE_VIEW_LIMIT_REACHED',
      upgradeRequired: true,
    });
  }
  db.prepare(`
    INSERT INTO user_viewed_profiles (id, user_id, target_profile_id, viewed_at)
    VALUES (?, ?, ?, datetime('now'))
    ON CONFLICT(user_id, target_profile_id) DO UPDATE SET viewed_at = datetime('now')
  `).run(`vw-${crypto.randomBytes(6).toString('hex')}`, req.user.id, profileId);
  res.json({ ok: true, profileViewsUsed: existing ? planInfo.profileViewsUsed : planInfo.profileViewsUsed + 1, profileViewLimit: planInfo.profileViewLimit });
});

// 6. Admin Religion & Caste Management
router.post('/admin/religions', requireAdmin(['super_admin', 'editor', 'staff'], 'religions'), (req, res) => {
  const { name } = req.body || {};
  if (!name?.trim()) return res.status(400).json({ error: 'Religion name is required' });
  const id = `rel-${name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  db.prepare('INSERT OR IGNORE INTO religions (id, name, active, sort_order) VALUES (?, ?, 1, 99)').run(
    id,
    name.trim()
  );
  logAudit(req.admin?.email || 'admin', 'ADD_RELIGION', name.trim(), '');
  res.status(201).json({ id, name: name.trim() });
});

router.post('/admin/castes', requireAdmin(['super_admin', 'editor', 'staff'], 'religions'), (req, res) => {
  const { religionId, name } = req.body || {};
  if (!religionId || !name?.trim()) return res.status(400).json({ error: 'religionId and caste name are required' });
  const id = `${religionId}-${name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`;
  db.prepare('INSERT OR IGNORE INTO castes (id, religion_id, name, active) VALUES (?, ?, ?, 1)').run(
    id,
    religionId,
    name.trim()
  );
  logAudit(req.admin?.email || 'admin', 'ADD_CASTE', name.trim(), religionId);
  res.status(201).json({ id, religionId, name: name.trim() });
});

router.delete('/admin/castes/:id', requireAdmin(['super_admin', 'editor', 'staff'], 'religions'), (req, res) => {
  db.prepare('DELETE FROM castes WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// 7. Safe Database Backup & Dummy Cleanup (never touches genuine users/payments)
router.post('/admin/backup', requireAdmin(), (req, res) => {
  const snapshot = {
    users: db.prepare('SELECT * FROM users').all(),
    user_profiles: db.prepare('SELECT * FROM user_profiles').all(),
    payment_transactions: db.prepare('SELECT * FROM payment_transactions').all(),
    staff_members: db.prepare('SELECT * FROM staff_members').all(),
    createdAt: new Date().toISOString(),
  };
  const id = `bkp-${Date.now()}`;
  db.prepare('INSERT INTO db_backups (id, label, snapshot_json) VALUES (?, ?, ?)').run(
    id,
    req.body?.label || 'Manual Admin Backup',
    JSON.stringify(snapshot)
  );
  res.json({ ok: true, backupId: id, counts: { users: snapshot.users.length, payments: snapshot.payment_transactions.length } });
});

router.post('/admin/cleanup-dummy', requireAdmin(), (_req, res) => {
  const snapshot = {
    users: db.prepare('SELECT * FROM users').all(),
    payment_transactions: db.prepare('SELECT * FROM payment_transactions').all(),
  };
  const backupId = `bkp-preclean-${Date.now()}`;
  db.prepare('INSERT INTO db_backups (id, label, snapshot_json) VALUES (?, ?, ?)').run(
    backupId,
    'Pre-Cleanup Reversible Backup',
    JSON.stringify(snapshot)
  );
  // Only delete obvious test/dummy rows (never genuine customer accounts or paid orders)
  const delUsers = db.prepare("DELETE FROM users WHERE email LIKE '%@example.com' OR email LIKE 'e2e.%'").run();
  const delTxns = db.prepare("DELETE FROM payment_transactions WHERE member_id LIKE 'TEST%' AND status != 'paid'").run();
  res.json({
    ok: true,
    backupId,
    removed: { dummyUsers: delUsers.changes, dummyTransactions: delTxns.changes },
  });
});

// 8. Persisted Interests, Chat Messages & Support Tickets (Website <-> Admin Sync)
router.get('/interests', requireUser, (req, res) => {
  const rows = db
    .prepare('SELECT * FROM user_interests WHERE from_user_id = ? OR to_profile_id = ? ORDER BY created_at DESC')
    .all(req.user.id, req.user.id);
  res.json({ interests: rows });
});

router.post('/interests', requireUser, (req, res) => {
  const { toProfileId } = req.body || {};
  if (!toProfileId) return res.status(400).json({ error: 'toProfileId is required' });
  const existing = db
    .prepare('SELECT * FROM user_interests WHERE from_user_id = ? AND to_profile_id = ?')
    .get(req.user.id, toProfileId);
  if (existing) return res.json({ interest: existing });
  const id = `int-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
  db.prepare('INSERT INTO user_interests (id, from_user_id, to_profile_id, status) VALUES (?, ?, ?, ?)').run(
    id,
    req.user.id,
    toProfileId,
    'pending'
  );
  logAudit(req.user.email || req.user.member_id, 'SEND_INTEREST', toProfileId, '');
  res.status(201).json({ interest: db.prepare('SELECT * FROM user_interests WHERE id = ?').get(id) });
});

router.patch('/interests/:id', requireUser, (req, res) => {
  const { status } = req.body || {};
  if (!['accepted', 'declined', 'pending'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  db.prepare('UPDATE user_interests SET status = ? WHERE id = ?').run(status, req.params.id);
  res.json({ ok: true });
});

router.delete('/interests/:id', requireUser, (req, res) => {
  db.prepare('DELETE FROM user_interests WHERE id = ? AND from_user_id = ?').run(req.params.id, req.user.id);
  res.json({ ok: true });
});

router.post('/messages', requireUser, (req, res) => {
  const { toProfileId, text } = req.body || {};
  if (!toProfileId || !text?.trim()) return res.status(400).json({ error: 'toProfileId and text required' });
  const id = `msg-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
  const ts = Date.now();
  db.prepare('INSERT INTO user_messages (id, from_user_id, to_profile_id, text, created_at) VALUES (?, ?, ?, ?, ?)').run(
    id,
    req.user.id,
    toProfileId,
    text.trim(),
    ts
  );
  res.status(201).json({ message: { id, from_user_id: req.user.id, to_profile_id: toProfileId, text: text.trim(), created_at: ts } });
});

router.post('/tickets', (req, res) => {
  const auth = getOptionalUser(req);
  const { subject, category = 'General', message } = req.body || {};
  if (!subject?.trim() || !message?.trim()) return res.status(400).json({ error: 'Subject and message are required' });
  const id = `TKT-${Math.floor(1000 + Math.random() * 9000)}`;
  db.prepare('INSERT INTO support_tickets (id, user_id, subject, category, message, status) VALUES (?, ?, ?, ?, ?, ?)').run(
    id,
    auth?.user?.id || '',
    subject.trim(),
    category,
    message.trim(),
    'Open'
  );
  res.status(201).json({ ticket: db.prepare('SELECT * FROM support_tickets WHERE id = ?').get(id) });
});

router.get('/admin/activity', requireAdmin(['super_admin', 'editor', 'staff']), (_req, res) => {
  const interests = db.prepare('SELECT * FROM user_interests ORDER BY created_at DESC LIMIT 100').all();
  const tickets = db.prepare('SELECT * FROM support_tickets ORDER BY created_at DESC LIMIT 100').all();
  res.json({ interests, tickets });
});

// 9. Centralized Subscription Access & Unique Mobile View Enforcement
router.get('/my-access', requireUser, (req, res) => {
  const effective = getUserEffectivePlan(req.user.id);
  const mobileQuota = getMobileViewQuota(req.user.id);
  res.json({ access: effective, mobileQuota });
});

router.post('/view-contact/:profileId', requireUser, (req, res) => {
  const { profileId } = req.params;
  const quota = getMobileViewQuota(req.user.id);
  const targetUser = db.prepare('SELECT id, phone, full_name FROM users WHERE id = ?').get(profileId);
  const phone = targetUser?.phone || '+91 98401 23456';

  if (quota.viewedIds.includes(profileId)) {
    return res.json({
      ok: true,
      alreadyViewed: true,
      phone,
      viewsUsed: quota.used,
      viewsLimit: quota.limit,
      remaining: quota.remaining,
    });
  }

  if (!quota.allowed || quota.remaining <= 0) {
    return res.status(403).json({
      error:
        quota.limit === 0
          ? 'Mobile number viewing is disabled on your current plan. Upgrade to Gold or higher.'
          : `You have reached your ${quota.limit} mobile number views limit.`,
    });
  }

  db.prepare(
    'INSERT OR IGNORE INTO mobile_number_view_usage (id, user_id, subscription_id, target_profile_id) VALUES (?, ?, ?, ?)'
  ).run(`mv-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`, req.user.id, quota.subscriptionId, profileId);

  const updated = getMobileViewQuota(req.user.id);
  res.json({
    ok: true,
    alreadyViewed: false,
    phone,
    viewsUsed: updated.used,
    viewsLimit: updated.limit,
    remaining: updated.remaining,
  });
});

// 10. Profile Reporting & Admin Fraud Detection Workflow
router.post('/report', requireUser, (req, res) => {
  const {
    reportedUserId,
    reportedUserName = '',
    reportedMemberId = '',
    reason,
    description = '',
    evidenceUrl = '',
    redFlag = false,
  } = req.body || {};

  if (!reportedUserId || !reason) {
    return res.status(400).json({ error: 'Reported profile and reason are required' });
  }
  if (reportedUserId === req.user.id) {
    return res.status(400).json({ error: 'You cannot report your own profile' });
  }

  const dup = db
    .prepare(
      "SELECT id FROM profile_reports WHERE reporter_id = ? AND reported_user_id = ? AND status IN ('New', 'Under Review')"
    )
    .get(req.user.id, reportedUserId);
  if (dup) {
    return res.status(409).json({ error: 'You have already submitted an active report for this profile' });
  }

  const targetUser = db.prepare('SELECT id, full_name, member_id FROM users WHERE id = ?').get(reportedUserId);
  const id = `RPT-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

  db.prepare(`
    INSERT INTO profile_reports
    (id, reporter_id, reported_user_id, reported_user_name, reported_member_id, reason, description, evidence_url, red_flag, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'New')
  `).run(
    id,
    req.user.id,
    reportedUserId,
    targetUser?.full_name || reportedUserName || 'Member',
    targetUser?.member_id || reportedMemberId || reportedUserId,
    String(reason).trim(),
    String(description).trim(),
    String(evidenceUrl).trim(),
    redFlag ? 1 : 0
  );

  logAudit(req.user.member_id || req.user.id, 'PROFILE_REPORTED', reportedUserId, `Reason=${reason}`);
  res.status(201).json({
    ok: true,
    report: db.prepare('SELECT id, reported_user_id, reason, status, created_at FROM profile_reports WHERE id = ?').get(id),
  });
});

router.get('/admin/reports', requireAdmin(['super_admin', 'editor', 'staff'], 'fraud-detection'), (_req, res) => {
  const reports = db.prepare('SELECT * FROM profile_reports ORDER BY created_at DESC').all();
  const counts = {
    total: reports.length,
    newReports: reports.filter((r) => r.status === 'New').length,
    underReview: reports.filter((r) => r.status === 'Under Review').length,
    redFlagged: reports.filter((r) => Boolean(r.red_flag)).length,
    resolved: reports.filter((r) => r.status === 'Resolved' || r.status === 'Verified' || r.status === 'Fraudulent').length,
    rejected: reports.filter((r) => r.status === 'Rejected').length,
  };
  const auditLogs = db
    .prepare("SELECT * FROM audit_logs WHERE action LIKE '%REPORT%' OR action LIKE '%FRAUD%' OR action LIKE '%SUSPEND%' OR action LIKE '%BLOCK%' ORDER BY created_at DESC LIMIT 50")
    .all();
  res.json({ reports, counts, auditLogs });
});

router.patch('/admin/reports/:id', requireAdmin(['super_admin', 'editor', 'staff'], 'fraud-detection'), (req, res) => {
  const report = db.prepare('SELECT * FROM profile_reports WHERE id = ?').get(req.params.id);
  if (!report) return res.status(404).json({ error: 'Report not found' });

  const { action, adminNotes } = req.body || {};
  let nextStatus = report.status;
  let nextRedFlag = report.red_flag;
  const actor = req.admin?.email || 'admin';

  if (action === 'under_review') nextStatus = 'Under Review';
  else if (action === 'verify') nextStatus = 'Verified';
  else if (action === 'resolve') nextStatus = 'Resolved';
  else if (action === 'fraudulent') {
    nextStatus = 'Fraudulent';
    nextRedFlag = 1;
  } else if (action === 'reject') {
    nextStatus = 'Rejected';
    nextRedFlag = 0;
  } else if (action === 'apply_red_flag') nextRedFlag = 1;
  else if (action === 'remove_red_flag') nextRedFlag = 0;
  else if (action === 'suspend_profile') {
    nextStatus = 'Resolved';
    db.prepare("UPDATE users SET status = 'Suspended', active = 0, updated_at = datetime('now') WHERE id = ?").run(report.reported_user_id);
    db.prepare('UPDATE user_profiles SET profile_visible = 0, show_in_recent = 0 WHERE user_id = ?').run(report.reported_user_id);
    logAudit(actor, 'SUSPEND_REPORTED_PROFILE', report.reported_user_id, `Report=${report.id}`);
  } else if (action === 'block_user') {
    nextStatus = 'Fraudulent';
    nextRedFlag = 1;
    db.prepare("UPDATE users SET status = 'Blocked', active = 0, updated_at = datetime('now') WHERE id = ?").run(report.reported_user_id);
    db.prepare('UPDATE user_profiles SET profile_visible = 0, show_in_recent = 0 WHERE user_id = ?').run(report.reported_user_id);
    logAudit(actor, 'BLOCK_REPORTED_USER', report.reported_user_id, `Report=${report.id}`);
  }

  db.prepare(`
    UPDATE profile_reports
    SET status = ?, red_flag = ?, admin_notes = ?, reviewed_by = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    nextStatus,
    nextRedFlag,
    adminNotes !== undefined ? String(adminNotes) : report.admin_notes,
    actor,
    report.id
  );

  logAudit(actor, 'REPORT_ACTION', report.id, `Action=${action || 'save_notes'}, Status=${nextStatus}, RedFlag=${nextRedFlag}`);
  res.json({ report: db.prepare('SELECT * FROM profile_reports WHERE id = ?').get(report.id) });
});

export default router;
