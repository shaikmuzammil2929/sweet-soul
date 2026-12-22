import express from 'express';
import multer from 'multer';
import bcrypt from 'bcryptjs';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { db, logAudit } from '../db.js';
import { decryptSecret } from '../crypto.js';
import { requireUser } from '../middleware/userAuth.js';
import { requireAdmin } from '../middleware/auth.js';
import { buildFullUser } from './userAuth.js';

const router = express.Router();
const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/jpg']);
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME.has(file.mimetype)) {
      return cb(new Error('Only JPEG, PNG, and WebP images are allowed'));
    }
    cb(null, true);
  },
});

// Current logged-in user
router.get('/me', requireUser, (req, res) => {
  res.json({ user: buildFullUser(req.user.id) });
});

// Update user profile & account details (persists to SQLite, reflects everywhere)
router.put('/profile', requireUser, (req, res) => {
  const b = req.body || {};
  const userId = req.user.id;

  if (b.email) {
    const cleanEmail = String(b.email).trim().toLowerCase();
    const dup = db.prepare('SELECT id FROM users WHERE LOWER(email) = ? AND id != ?').get(cleanEmail, userId);
    if (dup) return res.status(409).json({ error: 'Email already in use by another account' });
  }
  if (b.phone) {
    const cleanPhone = String(b.phone).trim();
    const dup = db.prepare('SELECT id FROM users WHERE phone = ? AND id != ?').get(cleanPhone, userId);
    if (dup) return res.status(409).json({ error: 'Mobile number already in use by another account' });
  }

  db.prepare(`
    UPDATE users SET
      full_name = COALESCE(?, full_name),
      email = COALESCE(?, email),
      phone = COALESCE(?, phone),
      avatar_url = COALESCE(?, avatar_url),
      updated_at = datetime('now')
    WHERE id = ?
  `).run(
    b.fullName?.trim() || null,
    b.email ? String(b.email).trim().toLowerCase() : null,
    b.phone?.trim() || null,
    b.avatarUrl !== undefined ? b.avatarUrl : null,
    userId
  );

  const p = b.profile || b;
  const cur = db.prepare('SELECT * FROM user_profiles WHERE user_id = ?').get(userId) || {};
  db.prepare(`
    UPDATE user_profiles SET
      profile_for = ?, creator_name = ?, gender = ?, dob = ?, height = ?, marital_status = ?, mother_tongue = ?,
      religion = ?, caste = ?, subcaste = ?, willing_any_caste = ?, show_in_recent = ?, profile_visible = ?,
      city = ?, state = ?, country = ?,
      education = ?, college = ?, organization = ?, occupation = ?, annual_income = ?,
      father_occupation = ?, mother_occupation = ?, siblings = ?, family_type = ?, family_children_status = ?, family_notes = ?,
      diet = ?, smoking_habit = ?, drinking_habit = ?, disability = ?, disability_details = ?, disability_visible = ?, about_me = ?, hobbies_json = ?, interests_json = ?, preferences_json = ?, privacy_json = ?, notification_prefs_json = ?,
      updated_at = datetime('now')
    WHERE user_id = ?
  `).run(
    p.profileFor ?? cur.profile_for ?? 'Myself',
    p.creatorName ?? cur.creator_name ?? b.fullName?.trim() ?? req.user.full_name ?? '',
    p.gender ?? cur.gender ?? 'Female',
    p.dob ?? cur.dob ?? '',
    p.height ?? cur.height ?? '5 ft 6 in',
    p.maritalStatus ?? cur.marital_status ?? 'Never Married',
    p.motherTongue ?? cur.mother_tongue ?? 'Tamil',
    p.religion ?? cur.religion ?? 'Hindu',
    p.caste ?? cur.caste ?? '',
    p.subcaste ?? cur.subcaste ?? '',
    p.willingAnyCaste !== undefined ? (p.willingAnyCaste ? 1 : 0) : (cur.willing_any_caste ?? 0),
    p.showInRecent !== undefined ? (p.showInRecent ? 1 : 0) : (cur.show_in_recent ?? 1),
    p.profileVisible !== undefined ? (p.profileVisible ? 1 : 0) : (cur.profile_visible ?? 1),
    p.city ?? cur.city ?? '',
    p.state ?? cur.state ?? '',
    p.country ?? cur.country ?? 'India',
    p.education ?? cur.education ?? '',
    p.college ?? cur.college ?? '',
    p.organization ?? cur.organization ?? '',
    p.occupation ?? cur.occupation ?? '',
    p.annualIncome ?? cur.annual_income ?? '',
    p.fatherOccupation ?? cur.father_occupation ?? '',
    p.motherOccupation ?? cur.mother_occupation ?? '',
    p.siblings ?? cur.siblings ?? '',
    p.familyType ?? cur.family_type ?? 'Nuclear',
    p.familyChildrenStatus ?? cur.family_children_status ?? 'No Children',
    p.familyNotes ?? cur.family_notes ?? '',
    p.diet ?? cur.diet ?? 'Vegetarian',
    p.smokingHabit ?? p.smoking ?? cur.smoking_habit ?? 'Non-Smoker',
    p.drinkingHabit ?? p.drinking ?? cur.drinking_habit ?? 'Non-Alcoholic',
    p.disability ?? cur.disability ?? 'No disability',
    p.disabilityDetails ?? cur.disability_details ?? '',
    p.disabilityVisible !== undefined ? (p.disabilityVisible ? 1 : 0) : (cur.disability_visible ?? 1),
    p.aboutMe ?? cur.about_me ?? '',
    JSON.stringify(p.hobbies ?? p.interests ?? JSON.parse(cur.hobbies_json || '[]')),
    JSON.stringify(p.interests ?? p.hobbies ?? JSON.parse(cur.interests_json || '[]')),
    JSON.stringify(p.preferences ?? JSON.parse(cur.preferences_json || '{}')),
    JSON.stringify(p.privacy ?? JSON.parse(cur.privacy_json || '{"photoVisibility":"subscribers","profileVisible":true}')),
    JSON.stringify(p.notificationPrefs ?? JSON.parse(cur.notification_prefs_json || '{"email":true,"sms":true,"matches":true}')),
    userId
  );

  logAudit(req.user.email || req.user.member_id, 'UPDATE_PROFILE', req.user.member_id, 'User updated profile');
  res.json({ user: buildFullUser(userId) });
});

// Upload Profile Avatar (AWS S3 'sweetsoul' bucket with base64 fallback)
router.post('/upload-avatar', requireUser, upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No image file provided' });

  const awsRow = db.prepare("SELECT * FROM api_keys WHERE provider = 'aws_s3' AND active = 1 LIMIT 1").get();
  const accessKeyId = awsRow?.key_id || process.env.AWS_ACCESS_KEY_ID;
  const secretAccessKey = awsRow ? decryptSecret(awsRow.encrypted_secret) : process.env.AWS_SECRET_ACCESS_KEY;
  const region = process.env.AWS_REGION || 'ap-south-2';
  const bucket = process.env.AWS_S3_BUCKET || 'sweetsoul';

  let avatarUrl = '';
  let storage = 's3';

  if (accessKeyId && secretAccessKey) {
    try {
      const key = `avatars/${req.user.member_id}-${Date.now()}-${req.file.originalname.replace(/\s+/g, '_')}`;
      const s3 = new S3Client({ region, credentials: { accessKeyId, secretAccessKey } });
      await s3.send(new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: req.file.buffer,
        ContentType: req.file.mimetype,
      }));
      avatarUrl = `https://${bucket}.s3.${region}.amazonaws.com/${key}`;
    } catch {
      storage = 'database';
    }
  } else {
    storage = 'database';
  }

  if (!avatarUrl) {
    const b64 = req.file.buffer.toString('base64');
    avatarUrl = `data:${req.file.mimetype};base64,${b64}`;
  }

  db.prepare("UPDATE users SET avatar_url = ?, updated_at = datetime('now') WHERE id = ?").run(avatarUrl, req.user.id);
  logAudit(req.user.email || req.user.member_id, 'UPLOAD_AVATAR', req.user.member_id, `Storage=${storage}`);
  res.json({ ok: true, avatarUrl, storage, user: buildFullUser(req.user.id) });
});

// Delete Profile Avatar (reverts to neutral blank avatar)
router.delete('/avatar', requireUser, (req, res) => {
  db.prepare("UPDATE users SET avatar_url = '', updated_at = datetime('now') WHERE id = ?").run(req.user.id);
  logAudit(req.user.email || req.user.member_id, 'DELETE_AVATAR', req.user.member_id, '');
  res.json({ ok: true, user: buildFullUser(req.user.id) });
});

async function saveFileToS3OrDataUrl(file, folder) {
  const awsRow = db.prepare("SELECT * FROM api_keys WHERE provider = 'aws_s3' AND active = 1 LIMIT 1").get();
  const accessKeyId = awsRow?.key_id || process.env.AWS_ACCESS_KEY_ID;
  const secretAccessKey = awsRow ? decryptSecret(awsRow.encrypted_secret) : process.env.AWS_SECRET_ACCESS_KEY;
  const region = process.env.AWS_REGION || 'ap-south-2';
  const bucket = process.env.AWS_S3_BUCKET || 'sweetsoul';
  if (accessKeyId && secretAccessKey) {
    try {
      const key = `${folder}/${Date.now()}-${file.originalname.replace(/\s+/g, '_')}`;
      const s3 = new S3Client({ region, credentials: { accessKeyId, secretAccessKey } });
      await s3.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: file.buffer, ContentType: file.mimetype }));
      return { url: `https://${bucket}.s3.${region}.amazonaws.com/${key}`, storage: 's3' };
    } catch {
      // fall through
    }
  }
  return { url: `data:${file.mimetype};base64,${file.buffer.toString('base64')}`, storage: 'database' };
}

// Multi-Photo Upload, Primary Selection & Delete
router.post('/photos', requireUser, upload.array('files', 10), async (req, res) => {
  const files = req.files || [];
  if (!files.length) return res.status(400).json({ error: 'No photos selected' });
  const settings = db.prepare('SELECT max_profile_photos FROM general_settings WHERE id = 1').get();
  const maxPhotos = Number(settings?.max_profile_photos || 6);

  const prof = db.prepare('SELECT photos_json FROM user_profiles WHERE user_id = ?').get(req.user.id);
  let photos = [];
  try {
    photos = JSON.parse(prof?.photos_json || '[]');
    if (!Array.isArray(photos)) photos = [];
  } catch {
    photos = [];
  }
  if (req.user.avatar_url && !photos.includes(req.user.avatar_url)) {
    photos.unshift(req.user.avatar_url);
  }
  if (photos.length + files.length > maxPhotos) {
    return res.status(400).json({ error: `Maximum ${maxPhotos} profile photos allowed.` });
  }

  let storage = 'database';
  for (const f of files) {
    if (!f.mimetype.startsWith('image/')) continue;
    const saved = await saveFileToS3OrDataUrl(f, `avatars/${req.user.id}`);
    photos.push(saved.url);
    storage = saved.storage;
  }

  db.prepare("UPDATE user_profiles SET photos_json = ?, updated_at = datetime('now') WHERE user_id = ?").run(
    JSON.stringify(photos),
    req.user.id
  );
  if (!req.user.avatar_url && photos[0]) {
    db.prepare("UPDATE users SET avatar_url = ?, updated_at = datetime('now') WHERE id = ?").run(photos[0], req.user.id);
  }
  logAudit(req.user.member_id, 'UPLOAD_MULTI_PHOTOS', req.user.member_id, `Count=${files.length}, Storage=${storage}`);
  res.json({ ok: true, photos, storage, user: buildFullUser(req.user.id) });
});

router.patch('/photos/primary', requireUser, (req, res) => {
  const { photoUrl } = req.body || {};
  if (!photoUrl) return res.status(400).json({ error: 'photoUrl is required' });
  db.prepare("UPDATE users SET avatar_url = ?, updated_at = datetime('now') WHERE id = ?").run(photoUrl, req.user.id);
  logAudit(req.user.member_id, 'SET_PRIMARY_PHOTO', req.user.member_id, '');
  res.json({ ok: true, user: buildFullUser(req.user.id) });
});

router.delete('/photos', requireUser, (req, res) => {
  const { photoUrl } = req.body || {};
  if (!photoUrl) return res.status(400).json({ error: 'photoUrl is required' });
  const prof = db.prepare('SELECT photos_json FROM user_profiles WHERE user_id = ?').get(req.user.id);
  let photos = [];
  try {
    photos = JSON.parse(prof?.photos_json || '[]');
    if (!Array.isArray(photos)) photos = [];
  } catch {
    photos = [];
  }
  photos = photos.filter((p) => p !== photoUrl);
  db.prepare("UPDATE user_profiles SET photos_json = ?, updated_at = datetime('now') WHERE user_id = ?").run(
    JSON.stringify(photos),
    req.user.id
  );
  if (req.user.avatar_url === photoUrl) {
    db.prepare("UPDATE users SET avatar_url = ?, updated_at = datetime('now') WHERE id = ?").run(photos[0] || '', req.user.id);
  }
  logAudit(req.user.member_id, 'DELETE_PHOTO', req.user.member_id, '');
  res.json({ ok: true, photos, user: buildFullUser(req.user.id) });
});

// ID Proof & Age Verification (private storage, never exposed publicly)
router.get('/id-proof', requireUser, (req, res) => {
  const row = db
    .prepare('SELECT id, doc_type, doc_number_masked, dob_claimed, status, rejection_reason, created_at, updated_at FROM id_verifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 1')
    .get(req.user.id);
  res.json({ verification: row || null });
});

router.delete('/id-proof', requireUser, (req, res) => {
  db.prepare("DELETE FROM id_verifications WHERE user_id = ? AND status != 'Approved'").run(req.user.id);
  res.json({ ok: true });
});

router.post('/id-proof', requireUser, upload.single('file'), async (req, res) => {
  const { docType = 'Aadhaar Card', docNumber = '', dobClaimed = '' } = req.body || {};
  if (!req.file) return res.status(400).json({ error: 'Please upload a valid ID document image or PDF' });
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
  if (!allowed.includes(req.file.mimetype)) {
    return res.status(400).json({ error: 'Only JPG, PNG, WebP, or PDF documents are supported' });
  }
  if (req.file.size > 5 * 1024 * 1024) {
    return res.status(400).json({ error: 'Document size must be under 5 MB' });
  }

  const cleanNum = String(docNumber || '').replace(/\s+/g, '');
  const masked = cleanNum.length > 4 ? `${'*'.repeat(cleanNum.length - 4)}${cleanNum.slice(-4)}` : '****';

  let docUrl = '';
  const awsRow = db.prepare("SELECT * FROM api_keys WHERE provider = 'aws_s3' AND active = 1 LIMIT 1").get();
  const accessKeyId = awsRow?.key_id || process.env.AWS_ACCESS_KEY_ID;
  const secretAccessKey = awsRow ? decryptSecret(awsRow.encrypted_secret) : process.env.AWS_SECRET_ACCESS_KEY;
  const region = process.env.AWS_REGION || 'ap-south-2';
  const bucket = process.env.AWS_S3_BUCKET || 'sweetsoul';

  if (accessKeyId && secretAccessKey) {
    try {
      const key = `private-id-docs/${req.user.id}/${Date.now()}-${req.file.originalname.replace(/\s+/g, '_')}`;
      const s3 = new S3Client({ region, credentials: { accessKeyId, secretAccessKey } });
      await s3.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: req.file.buffer, ContentType: req.file.mimetype }));
      docUrl = `https://${bucket}.s3.${region}.amazonaws.com/${key}`;
    } catch {
      docUrl = '';
    }
  }
  if (!docUrl) {
    docUrl = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
  }

  const id = `IDV-${Date.now().toString().slice(-6)}`;
  db.prepare(`
    INSERT INTO id_verifications (id, user_id, member_id, full_name, doc_type, doc_number_masked, doc_url, dob_claimed, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Pending')
  `).run(id, req.user.id, req.user.member_id, req.user.full_name, docType, masked, docUrl, dobClaimed);

  logAudit(req.user.member_id, 'ID_PROOF_SUBMITTED', id, docType);
  res.status(201).json({
    ok: true,
    verification: db
      .prepare('SELECT id, doc_type, doc_number_masked, dob_claimed, status, rejection_reason, created_at FROM id_verifications WHERE id = ?')
      .get(id),
  });
});

router.get('/admin/id-proofs', requireAdmin(['super_admin', 'editor', 'staff'], 'profile-approval'), (_req, res) => {
  const rows = db.prepare('SELECT * FROM id_verifications ORDER BY created_at DESC').all();
  res.json({ verifications: rows });
});

router.patch('/admin/id-proofs/:id', requireAdmin(['super_admin', 'editor', 'staff'], 'profile-approval'), (req, res) => {
  const row = db.prepare('SELECT * FROM id_verifications WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'ID verification record not found' });
  const { status = 'Approved', rejectionReason = '' } = req.body || {};
  db.prepare(`
    UPDATE id_verifications SET status = ?, rejection_reason = ?, reviewed_by = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(status, rejectionReason, req.admin.email, row.id);

  if (status === 'Approved') {
    db.prepare("UPDATE users SET verified_badge = 1, updated_at = datetime('now') WHERE id = ?").run(row.user_id);
  } else if (status === 'Rejected') {
    db.prepare("UPDATE users SET verified_badge = 0, updated_at = datetime('now') WHERE id = ?").run(row.user_id);
  }
  logAudit(req.admin.email, 'ID_PROOF_REVIEWED', row.id, `${status} ${rejectionReason}`.trim());
  res.json({ verification: db.prepare('SELECT * FROM id_verifications WHERE id = ?').get(row.id) });
});

// Change Password
router.put('/change-password', requireUser, (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!newPassword || newPassword.length < 6) {
    return res.status(400).json({ error: 'New password must be at least 6 characters' });
  }
  if (req.user.password_hash && (!currentPassword || !bcrypt.compareSync(currentPassword, req.user.password_hash))) {
    return res.status(401).json({ error: 'Current password is incorrect' });
  }
  const hash = bcrypt.hashSync(newPassword, 10);
  db.prepare("UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?").run(hash, req.user.id);
  logAudit(req.user.email || req.user.member_id, 'CHANGE_PASSWORD', req.user.member_id, 'Password changed');
  res.json({ ok: true, message: 'Password updated successfully' });
});

// Active sessions & Logout all devices
router.get('/sessions', requireUser, (req, res) => {
  const rows = db
    .prepare('SELECT id, device_info, ip, active, created_at FROM user_sessions WHERE user_id = ? AND active = 1 ORDER BY created_at DESC')
    .all(req.user.id);
  res.json({ sessions: rows });
});

router.post('/logout-all', requireUser, (req, res) => {
  db.prepare('UPDATE user_sessions SET active = 0 WHERE user_id = ?').run(req.user.id);
  res.json({ ok: true });
});

router.delete('/account', requireUser, (req, res) => {
  db.prepare('DELETE FROM users WHERE id = ?').run(req.user.id);
  res.json({ ok: true });
});

// ---------------- ADMIN ENDPOINTS FOR REAL USERS & LOGS ----------------
router.get('/admin/users', requireAdmin(['super_admin', 'editor', 'staff']), (_req, res) => {
  const rows = db.prepare('SELECT id FROM users ORDER BY created_at DESC').all();
  res.json({ users: rows.map((r) => buildFullUser(r.id)).filter(Boolean) });
});

router.post('/admin/users', requireAdmin(['super_admin', 'editor', 'staff']), (req, res) => {
  const b = req.body || {};
  if (!b.fullName?.trim()) return res.status(400).json({ error: 'Full name is required' });
  const id = `usr-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const memberId = `SSM${Math.floor(100000 + Math.random() * 899999)}`;
  const cleanEmail = b.email ? String(b.email).trim().toLowerCase() : null;
  const cleanPhone = b.phone ? String(b.phone).trim() : null;

  if (cleanEmail && db.prepare('SELECT id FROM users WHERE LOWER(email) = ?').get(cleanEmail)) {
    return res.status(409).json({ error: 'Email already exists' });
  }
  const passHash = bcrypt.hashSync(b.password || 'SweetSouls@123', 10);

  db.prepare(`
    INSERT INTO users (id, member_id, full_name, email, phone, password_hash, avatar_url, email_verified, verified_badge, plan, status, active)
    VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?, 'Active', 1)
  `).run(
    id,
    memberId,
    b.fullName.trim(),
    cleanEmail,
    cleanPhone,
    passHash,
    b.avatarUrl || '',
    b.verifiedBadge ? 1 : 1,
    b.plan || 'free'
  );

  db.prepare(`
    INSERT INTO user_profiles (user_id, profile_for, creator_name, gender, dob, city, state, religion, caste, education, occupation, about_me, show_in_recent, profile_visible)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1)
  `).run(
    id,
    b.profileFor || 'Myself',
    b.fullName.trim(),
    b.gender || 'Female',
    b.dob || '1998-05-15',
    b.city || 'Hyderabad',
    b.state || 'Telangana',
    b.religion || 'Hindu',
    b.caste || 'Reddy',
    b.education || 'B.Tech',
    b.occupation || 'Software Engineer',
    b.aboutMe || ''
  );

  logAudit(req.admin.email, 'ADMIN_CREATE_USER', memberId, b.fullName.trim());
  res.status(201).json({ ok: true, user: buildFullUser(id) });
});

router.patch('/admin/users/:id', requireAdmin(['super_admin', 'editor', 'staff']), (req, res) => {
  const { id } = req.params;
  const b = req.body || {};
  const existing = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'User not found' });

  db.prepare(`
    UPDATE users SET
      full_name = COALESCE(?, full_name),
      avatar_url = COALESCE(?, avatar_url),
      plan = COALESCE(?, plan),
      status = COALESCE(?, status),
      active = COALESCE(?, active),
      verified_badge = COALESCE(?, verified_badge),
      updated_at = datetime('now')
    WHERE id = ?
  `).run(
    b.fullName || null,
    b.avatarUrl !== undefined ? b.avatarUrl : null,
    b.plan || null,
    b.status || null,
    typeof b.active === 'boolean' ? (b.active ? 1 : 0) : null,
    typeof b.verifiedBadge === 'boolean' ? (b.verifiedBadge ? 1 : 0) : null,
    id
  );

  if (b.city || b.occupation || b.education) {
    db.prepare(`
      UPDATE user_profiles SET
        city = COALESCE(?, city),
        occupation = COALESCE(?, occupation),
        education = COALESCE(?, education),
        updated_at = datetime('now')
      WHERE user_id = ?
    `).run(b.city || null, b.occupation || null, b.education || null, id);
  }

  logAudit(req.admin.email, 'ADMIN_UPDATE_USER', existing.member_id, JSON.stringify(b));
  res.json({ user: buildFullUser(id) });
});

router.delete('/admin/users/:id', requireAdmin(), (req, res) => {
  const existing = db.prepare('SELECT member_id FROM users WHERE id = ?').get(req.params.id);
  db.prepare('DELETE FROM users WHERE id = ?').run(req.params.id);
  if (existing) logAudit(req.admin.email, 'ADMIN_DELETE_USER', existing.member_id);
  res.json({ ok: true });
});

router.get('/admin/logs', requireAdmin(), (_req, res) => {
  const emailLogs = db.prepare('SELECT * FROM email_logs ORDER BY id DESC LIMIT 50').all();
  const resetLogs = db.prepare('SELECT * FROM password_reset_logs ORDER BY id DESC LIMIT 50').all();
  res.json({ emailLogs, resetLogs });
});

export default router;
