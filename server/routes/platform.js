import express from 'express';
import multer from 'multer';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { db, logAudit } from '../db.js';
import { requireAdmin } from '../middleware/auth.js';
import { decryptSecret } from '../crypto.js';
import { invalidateCache } from '../redis.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

// Initialize extra tables for two-way sync (offers/coupons, notifications, tickets, settings)
db.exec(`
  CREATE TABLE IF NOT EXISTS offers_coupons (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    discount TEXT NOT NULL,
    applicable_on TEXT NOT NULL,
    validity TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Active',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS broadcast_notifications (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL,
    audience TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Sent',
    reach TEXT NOT NULL DEFAULT '100%',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS support_tickets (
    id TEXT PRIMARY KEY,
    member_name TEXT NOT NULL,
    member_id TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    subject TEXT NOT NULL,
    category TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Open',
    messages_json TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS general_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    platform_name TEXT NOT NULL,
    tagline TEXT NOT NULL,
    admin_email TEXT NOT NULL,
    support_email TEXT NOT NULL,
    contact_number TEXT NOT NULL,
    timezone TEXT NOT NULL,
    logo_url TEXT NOT NULL,
    favicon_url TEXT NOT NULL,
    seo_description TEXT NOT NULL,
    launch_mode_enabled INTEGER NOT NULL DEFAULT 1,
    launch_date TEXT DEFAULT '',
    launch_countdown_seconds INTEGER NOT NULL DEFAULT 3,
    launch_animation_enabled INTEGER NOT NULL DEFAULT 1,
    launch_announcement_text TEXT DEFAULT 'Sweet Soul – Find Your Perfect Partner Here.',
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

const ensurePlatformCol = (col, def) => {
  const cols = db.prepare('PRAGMA table_info(general_settings)').all().map((c) => c.name);
  if (!cols.includes(col)) db.exec(`ALTER TABLE general_settings ADD COLUMN ${col} ${def}`);
};
ensurePlatformCol('launch_mode_enabled', 'INTEGER NOT NULL DEFAULT 0');
ensurePlatformCol('launch_date', "TEXT DEFAULT ''");
ensurePlatformCol('launch_countdown_seconds', 'INTEGER NOT NULL DEFAULT 3');
ensurePlatformCol('launch_animation_enabled', 'INTEGER NOT NULL DEFAULT 1');
ensurePlatformCol('launch_announcement_text', "TEXT DEFAULT 'Sweet Soul – Find Your Perfect Partner Here.'");
ensurePlatformCol('contact_address', "TEXT DEFAULT 'Hyderabad, Telangana, India'");
ensurePlatformCol('announcement_bar_text', "TEXT DEFAULT 'New Year Special – Gold Coin Gift for the First 10 Successful Couples!'");
ensurePlatformCol('announcement_bar_enabled', 'INTEGER NOT NULL DEFAULT 1');
ensurePlatformCol('max_profile_photos', 'INTEGER NOT NULL DEFAULT 6');
ensurePlatformCol('header_title', "TEXT DEFAULT 'Sweet Souls Matrimony'");
ensurePlatformCol('header_animation_enabled', 'INTEGER NOT NULL DEFAULT 1');
ensurePlatformCol('special_offer_enabled', 'INTEGER NOT NULL DEFAULT 1');
ensurePlatformCol('special_offer_title', "TEXT DEFAULT 'NEW YEAR SPECIAL OFFER'");
ensurePlatformCol('special_offer_description', "TEXT DEFAULT 'Flat 30% OFF on Golden Soul & above + Gold Coin Gift for First 10 Couples!'");
ensurePlatformCol('special_offer_price', "TEXT DEFAULT '₹999'");
ensurePlatformCol('special_offer_plan_id', "TEXT DEFAULT 'gold'");
ensurePlatformCol('special_offer_start_date', "TEXT DEFAULT '2026-12-20'");
ensurePlatformCol('special_offer_end_date', "TEXT DEFAULT '2027-01-31'");

// Seed defaults if empty
const offerCount = db.prepare('SELECT COUNT(*) as c FROM offers_coupons').get().c;
if (offerCount === 0) {
  const ins = db.prepare('INSERT INTO offers_coupons (id, name, type, discount, applicable_on, validity, status) VALUES (?, ?, ?, ?, ?, ?, ?)');
  ins.run('off-1', 'New Year Special', 'Offer', '30% OFF', 'All Plans', 'Dec 01, 2026 - Jan 15, 2027', 'Active');
  ins.run('off-2', 'FESTIVE50', 'Coupon', '₹500 OFF', 'Gold & Above', 'Dec 05, 2026 - Dec 31, 2026', 'Active');
  ins.run('off-3', 'WELCOME10', 'Coupon', '10% OFF', 'All Plans', 'Dec 01, 2026 - Dec 31, 2026', 'Active');
  ins.run('off-4', 'COUPLE20', 'Coupon', '20% OFF', 'Gold & Platinum', 'Dec 10, 2026 - Jan 10, 2027', 'Scheduled');
}

const settingsCount = db.prepare('SELECT COUNT(*) as c FROM general_settings').get().c;
if (settingsCount === 0) {
  db.prepare(`
    INSERT INTO general_settings (id, platform_name, tagline, admin_email, support_email, contact_number, timezone, logo_url, favicon_url, seo_description, contact_address)
    VALUES (1, 'Sweet Souls Matrimony', 'Find Your Perfect Life Partner', 'sweetsoulsmatrimony69@gmail.com', 'sweetsoulsmatrimony69@gmail.com', '81215 89725', '(GMT+05:30) India Standard Time', '/assets/logo.png', '/assets/favicon.png', 'A trusted matrimony platform to find your perfect life partner with verified profiles, safe communication and smart match suggestions.', 'Hyderabad, Telangana, India')
  `).run();
}

// Public General Settings & Gold Coin Campaign
router.get('/settings/public', (_req, res) => {
  const row = db.prepare('SELECT * FROM general_settings WHERE id = 1').get();
  const campaign = db.prepare('SELECT * FROM gold_coin_campaign WHERE id = 1').get();
  res.json({ settings: row, campaign });
});

router.patch('/settings', requireAdmin(), async (req, res) => {
  const cur = db.prepare('SELECT * FROM general_settings WHERE id = 1').get();
  const b = req.body || {};
  db.prepare(`
    UPDATE general_settings SET
      platform_name = ?, tagline = ?, admin_email = ?, support_email = ?,
      contact_number = ?, timezone = ?, logo_url = ?, favicon_url = ?,
      seo_description = ?, launch_mode_enabled = ?, launch_date = ?,
      launch_countdown_seconds = ?, launch_animation_enabled = ?,
      launch_announcement_text = ?, contact_address = ?,
      announcement_bar_text = ?, announcement_bar_enabled = ?,
      max_profile_photos = ?, header_title = ?, header_animation_enabled = ?,
      special_offer_enabled = ?, special_offer_title = ?, special_offer_description = ?,
      special_offer_price = ?, special_offer_plan_id = ?, special_offer_start_date = ?, special_offer_end_date = ?,
      updated_at = datetime('now')
    WHERE id = 1
  `).run(
    b.platform_name ?? cur.platform_name,
    b.tagline ?? cur.tagline,
    b.admin_email ?? cur.admin_email,
    b.support_email ?? cur.support_email,
    b.contact_number ?? cur.contact_number,
    b.timezone ?? cur.timezone,
    b.logo_url ?? cur.logo_url,
    b.favicon_url ?? cur.favicon_url,
    b.seo_description ?? cur.seo_description,
    b.launch_mode_enabled !== undefined ? (b.launch_mode_enabled ? 1 : 0) : (cur.launch_mode_enabled ?? 0),
    b.launch_date ?? cur.launch_date ?? '',
    Number(b.launch_countdown_seconds ?? cur.launch_countdown_seconds ?? 3),
    b.launch_animation_enabled !== undefined ? (b.launch_animation_enabled ? 1 : 0) : (cur.launch_animation_enabled ?? 1),
    b.launch_announcement_text ?? cur.launch_announcement_text ?? 'Sweet Soul – Find Your Perfect Partner Here.',
    b.contact_address ?? cur.contact_address ?? 'Hyderabad, Telangana, India',
    b.announcement_bar_text ?? cur.announcement_bar_text ?? 'New Year Special – Gold Coin Gift for the First 10 Successful Couples!',
    b.announcement_bar_enabled !== undefined ? (b.announcement_bar_enabled ? 1 : 0) : (cur.announcement_bar_enabled ?? 1),
    Number(b.max_profile_photos ?? cur.max_profile_photos ?? 6),
    b.header_title ?? cur.header_title ?? 'Sweet Souls Matrimony',
    b.header_animation_enabled !== undefined ? (b.header_animation_enabled ? 1 : 0) : (cur.header_animation_enabled ?? 1),
    b.special_offer_enabled !== undefined ? (b.special_offer_enabled ? 1 : 0) : (cur.special_offer_enabled ?? 1),
    b.special_offer_title ?? cur.special_offer_title ?? 'NEW YEAR SPECIAL OFFER',
    b.special_offer_description ?? cur.special_offer_description ?? 'Flat 30% OFF on Golden Soul & above + Gold Coin Gift for First 10 Couples!',
    b.special_offer_price ?? cur.special_offer_price ?? '₹999',
    b.special_offer_plan_id ?? cur.special_offer_plan_id ?? 'gold',
    b.special_offer_start_date ?? cur.special_offer_start_date ?? '2026-12-20',
    b.special_offer_end_date ?? cur.special_offer_end_date ?? '2027-01-31'
  );
  await invalidateCache('sections:public');
  logAudit(req.admin.email, 'UPDATE_SETTINGS', 'general_settings', 'Updated platform settings');
  res.json({ settings: db.prepare('SELECT * FROM general_settings WHERE id = 1').get() });
});

// Offers & Coupons
router.get('/offers', (_req, res) => {
  res.json({ offers: db.prepare('SELECT * FROM offers_coupons ORDER BY created_at DESC').all() });
});

router.post('/offers', requireAdmin(['super_admin', 'editor', 'staff'], 'subscriptions'), (req, res) => {
  const { name, type = 'Coupon', discount, applicable_on = 'All Plans', validity = 'Dec 2026', status = 'Active' } = req.body || {};
  if (!name || !discount) return res.status(400).json({ error: 'Name and discount required' });
  const id = `off-${Date.now()}`;
  db.prepare('INSERT INTO offers_coupons (id, name, type, discount, applicable_on, validity, status) VALUES (?, ?, ?, ?, ?, ?, ?)').run(
    id, name, type, discount, applicable_on, validity, status
  );
  logAudit(req.admin.email, 'CREATE_OFFER', name, discount);
  res.status(201).json({ offer: db.prepare('SELECT * FROM offers_coupons WHERE id = ?').get(id) });
});

router.delete('/offers/:id', requireAdmin(['super_admin', 'editor', 'staff'], 'subscriptions'), (req, res) => {
  db.prepare('DELETE FROM offers_coupons WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// Broadcast Notifications
router.get('/notifications', (_req, res) => {
  res.json({ notifications: db.prepare('SELECT * FROM broadcast_notifications ORDER BY created_at DESC').all() });
});

router.post('/notifications', requireAdmin(['super_admin', 'editor', 'staff'], 'notifications'), (req, res) => {
  const { title, message, type = 'Match', audience = 'All Members', status = 'Sent' } = req.body || {};
  if (!title || !message) return res.status(400).json({ error: 'Title and message required' });
  const id = `notif-${Date.now()}`;
  db.prepare('INSERT INTO broadcast_notifications (id, title, message, type, audience, status, reach) VALUES (?, ?, ?, ?, ?, ?, ?)').run(
    id, title, message, type, audience, status, '12,540 (100%)'
  );
  logAudit(req.admin.email, 'SEND_NOTIFICATION', title, audience);
  res.status(201).json({ notification: db.prepare('SELECT * FROM broadcast_notifications WHERE id = ?').get(id) });
});

router.delete('/notifications/:id', requireAdmin(['super_admin', 'editor', 'staff'], 'notifications'), (req, res) => {
  db.prepare('DELETE FROM broadcast_notifications WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// AWS S3 Background Upload (with automatic base64 Data URL fallback so Admin uploads always display)
router.post('/s3/upload', requireAdmin(['super_admin', 'editor', 'staff']), upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const awsRow = db.prepare("SELECT * FROM api_keys WHERE provider = 'aws_s3' AND active = 1 LIMIT 1").get();
  const accessKeyId = awsRow?.key_id || process.env.AWS_ACCESS_KEY_ID;
  const secretAccessKey = awsRow ? decryptSecret(awsRow.encrypted_secret) : process.env.AWS_SECRET_ACCESS_KEY;
  const region = process.env.AWS_REGION || 'ap-south-2';
  const bucket = process.env.AWS_S3_BUCKET || 'sweetsoul';

  let url = '';
  let key = '';
  let storage = 's3';

  if (accessKeyId && secretAccessKey) {
    try {
      key = `uploads/${Date.now()}-${req.file.originalname.replace(/\s+/g, '_')}`;
      const s3 = new S3Client({ region, credentials: { accessKeyId, secretAccessKey } });
      await s3.send(new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: req.file.buffer,
        ContentType: req.file.mimetype,
      }));
      url = `https://${bucket}.s3.${region}.amazonaws.com/${key}`;
    } catch {
      url = '';
    }
  }

  if (!url) {
    storage = 'inline-fallback';
    url = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
  }

  logAudit(req.admin.email, 'S3_UPLOAD', key || req.file.originalname, storage);
  res.json({ ok: true, url, key, storage });
});

// Gold Coin Welcome Gift Campaign Management
router.get('/campaign/public', (_req, res) => {
  const campaign = db.prepare('SELECT * FROM gold_coin_campaign WHERE id = 1').get();
  res.json({ campaign });
});

router.get('/campaign/admin', requireAdmin(['super_admin', 'editor', 'staff']), (_req, res) => {
  const campaign = db.prepare('SELECT * FROM gold_coin_campaign WHERE id = 1').get();
  const claims = db.prepare('SELECT * FROM gold_coin_claims ORDER BY created_at DESC').all();
  res.json({ campaign, claims });
});

router.patch('/campaign', requireAdmin(['super_admin', 'editor']), (req, res) => {
  const cur = db.prepare('SELECT * FROM gold_coin_campaign WHERE id = 1').get();
  const b = req.body || {};
  db.prepare(`
    UPDATE gold_coin_campaign SET
      title = ?, banner_text = ?, description = ?, image_url = ?,
      start_date = ?, end_date = ?, max_couples = ?, terms_text = ?,
      active = ?, updated_at = datetime('now')
    WHERE id = 1
  `).run(
    b.title ?? cur.title,
    b.banner_text ?? cur.banner_text,
    b.description ?? cur.description,
    b.image_url ?? cur.image_url,
    b.start_date ?? cur.start_date,
    b.end_date ?? cur.end_date,
    Number(b.max_couples ?? cur.max_couples ?? 10),
    b.terms_text ?? cur.terms_text,
    b.active !== undefined ? (b.active ? 1 : 0) : cur.active
  );
  logAudit(req.admin.email, 'UPDATE_CAMPAIGN', 'gold_coin_campaign', b.title || cur.title);
  res.json({ campaign: db.prepare('SELECT * FROM gold_coin_campaign WHERE id = 1').get() });
});

router.patch('/campaign/claims/:id', requireAdmin(['super_admin', 'editor']), (req, res) => {
  const claim = db.prepare('SELECT * FROM gold_coin_claims WHERE id = ?').get(req.params.id);
  if (!claim) return res.status(404).json({ error: 'Claim not found' });
  const { status = 'Approved' } = req.body || {};
  db.prepare('UPDATE gold_coin_claims SET status = ?, reviewed_by = ? WHERE id = ?').run(
    status,
    req.admin.email,
    claim.id
  );
  const approvedCount = db.prepare("SELECT COUNT(*) as c FROM gold_coin_claims WHERE status = 'Approved'").get().c;
  db.prepare('UPDATE gold_coin_campaign SET approved_couples = ? WHERE id = 1').run(approvedCount);
  logAudit(req.admin.email, 'CAMPAIGN_CLAIM_ACTION', claim.id, status);
  res.json({ claim: db.prepare('SELECT * FROM gold_coin_claims WHERE id = ?').get(claim.id), approvedCount });
});

export default router;
