import express from 'express';
import multer from 'multer';
import { parse } from 'csv-parse/sync';
import Razorpay from 'razorpay';
import { S3Client, HeadBucketCommand } from '@aws-sdk/client-s3';
import { db, logAudit } from '../db.js';
import { requireAdmin } from '../middleware/auth.js';
import { decryptSecret, encryptSecret, maskSecret, pemFingerprint } from '../crypto.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 2 * 1024 * 1024 } });

function formatKeyRow(row) {
  const rawSecret = decryptSecret(row.encrypted_secret);
  return {
    id: row.id,
    provider: row.provider,
    label: row.label,
    keyId: row.key_id,
    maskedSecret: maskSecret(rawSecret),
    mode: row.mode,
    active: Boolean(row.active),
    status: row.status,
    lastTestedAt: row.last_tested_at,
    lastTestResult: row.last_test_result,
    updatedAt: row.updated_at,
  };
}

// List API keys (masked secrets only)
router.get('/keys', requireAdmin(), (_req, res) => {
  const rows = db.prepare('SELECT * FROM api_keys ORDER BY created_at DESC').all();
  res.json({ keys: rows.map(formatKeyRow) });
});

// Add new API key
router.post('/keys', requireAdmin(['super_admin']), (req, res) => {
  const { provider, label, keyId, keySecret, mode = 'test' } = req.body || {};
  if (!provider || !label || !keyId || !keySecret) {
    return res.status(400).json({ error: 'provider, label, keyId, and keySecret are required' });
  }
  const id = `key-${provider}-${Date.now()}`;
  db.prepare(`
    INSERT INTO api_keys (id, provider, label, key_id, encrypted_secret, mode, active, status)
    VALUES (?, ?, ?, ?, ?, ?, 1, 'pending')
  `).run(id, provider, label.trim(), keyId.trim(), encryptSecret(keySecret.trim()), mode);

  logAudit(req.admin.email, 'ADD_API_KEY', id, `${provider} (${mode})`);
  const created = db.prepare('SELECT * FROM api_keys WHERE id = ?').get(id);
  res.status(201).json({ key: formatKeyRow(created) });
});

// Update / Toggle / Replace API key
router.patch('/keys/:id', requireAdmin(['super_admin']), (req, res) => {
  const { id } = req.params;
  const existing = db.prepare('SELECT * FROM api_keys WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'API key not found' });

  const nextLabel = req.body.label?.trim() || existing.label;
  const nextKeyId = req.body.keyId?.trim() || existing.key_id;
  const nextEncrypted = req.body.keySecret?.trim()
    ? encryptSecret(req.body.keySecret.trim())
    : existing.encrypted_secret;
  const nextMode = req.body.mode || existing.mode;
  const nextActive = typeof req.body.active === 'boolean' ? (req.body.active ? 1 : 0) : existing.active;

  db.prepare(`
    UPDATE api_keys
    SET label = ?, key_id = ?, encrypted_secret = ?, mode = ?, active = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(nextLabel, nextKeyId, nextEncrypted, nextMode, nextActive, id);

  logAudit(req.admin.email, 'UPDATE_API_KEY', id, `Active=${nextActive}, Mode=${nextMode}`);
  const updated = db.prepare('SELECT * FROM api_keys WHERE id = ?').get(id);
  res.json({ key: formatKeyRow(updated) });
});

router.delete('/keys/:id', requireAdmin(['super_admin']), (req, res) => {
  db.prepare('DELETE FROM api_keys WHERE id = ?').run(req.params.id);
  logAudit(req.admin.email, 'DELETE_API_KEY', req.params.id);
  res.json({ ok: true });
});

// Live Connection Test for Razorpay or AWS S3
router.post('/keys/:id/test', requireAdmin(), async (req, res) => {
  const row = db.prepare('SELECT * FROM api_keys WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'API key not found' });

  const secret = decryptSecret(row.encrypted_secret);
  let ok = false;
  let resultMsg = '';

  try {
    if (row.provider === 'razorpay') {
      const rzp = new Razorpay({ key_id: row.key_id, key_secret: secret });
      await rzp.orders.all({ count: 1 });
      ok = true;
      resultMsg = `Razorpay ${row.mode.toUpperCase()} API authenticated successfully`;
    } else if (row.provider === 'aws_s3') {
      const s3 = new S3Client({
        region: process.env.AWS_REGION || 'ap-south-2',
        credentials: { accessKeyId: row.key_id, secretAccessKey: secret },
      });
      const bucket = process.env.AWS_S3_BUCKET || 'sweetsoul';
      await s3.send(new HeadBucketCommand({ Bucket: bucket }));
      ok = true;
      resultMsg = `AWS S3 bucket "${bucket}" reachable`;
    } else {
      ok = Boolean(row.key_id && secret);
      resultMsg = ok ? 'Key format valid' : 'Missing key or secret';
    }
  } catch (err) {
    ok = false;
    resultMsg = err?.error?.description || err?.message || 'Connection test failed';
  }

  db.prepare(`
    UPDATE api_keys
    SET status = ?, last_tested_at = datetime('now'), last_test_result = ?
    WHERE id = ?
  `).run(ok ? 'connected' : 'error', resultMsg, row.id);

  logAudit(req.admin.email, 'TEST_API_KEY', row.id, resultMsg);
  const updated = db.prepare('SELECT * FROM api_keys WHERE id = ?').get(row.id);
  res.json({ ok, message: resultMsg, key: formatKeyRow(updated) });
});

// CSV Preview & Format Detection
router.post('/csv/preview', requireAdmin(), upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No CSV file uploaded' });
  try {
    const content = req.file.buffer.toString('utf8').replace(/^\uFEFF/, '');
    const records = parse(content, { columns: true, skip_empty_lines: true, trim: true });
    if (!records.length) return res.status(400).json({ error: 'CSV file is empty' });

    const headers = Object.keys(records[0]);
    let formatType = 'generic';
    if (headers.includes('key_id') && headers.includes('key_secret')) {
      formatType = 'razorpay_keys';
    } else if (headers.includes('Access key ID') && headers.includes('Secret access key')) {
      formatType = 'aws_access_keys';
    } else if (headers.includes('name') && (headers.includes('city') || headers.includes('age'))) {
      formatType = 'member_profiles';
    }

    const preview = records.map((row, index) => {
      let duplicate = false;
      let valid = true;
      let summary = '';

      if (formatType === 'razorpay_keys') {
        const keyId = row.key_id || '';
        valid = keyId.startsWith('rzp_') && Boolean(row.key_secret);
        duplicate = Boolean(db.prepare('SELECT id FROM api_keys WHERE key_id = ?').get(keyId));
        summary = `Razorpay (${keyId.startsWith('rzp_test_') ? 'TEST' : 'LIVE'}) • ${keyId}`;
      } else if (formatType === 'aws_access_keys') {
        const keyId = row['Access key ID'] || '';
        valid = keyId.startsWith('AKIA') && Boolean(row['Secret access key']);
        duplicate = Boolean(db.prepare('SELECT id FROM api_keys WHERE key_id = ?').get(keyId));
        summary = `AWS IAM Key • ${keyId}`;
      } else {
        valid = Object.values(row).some(Boolean);
        summary = headers.map((h) => `${h}: ${h.toLowerCase().includes('secret') ? '••••' : row[h]}`).join(' | ');
      }

      return { rowNumber: index + 1, valid, duplicate, summary, raw: formatType === 'member_profiles' ? row : undefined };
    });

    res.json({
      filename: req.file.originalname,
      formatType,
      headers,
      totalRows: records.length,
      preview,
    });
  } catch (err) {
    res.status(400).json({ error: `CSV parse error: ${err.message}` });
  }
});

// CSV Import execution
router.post('/csv/import', requireAdmin(['super_admin']), upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No CSV file uploaded' });
  try {
    const content = req.file.buffer.toString('utf8').replace(/^\uFEFF/, '');
    const records = parse(content, { columns: true, skip_empty_lines: true, trim: true });
    const headers = Object.keys(records[0] || {});

    let formatType = 'generic';
    if (headers.includes('key_id') && headers.includes('key_secret')) formatType = 'razorpay_keys';
    else if (headers.includes('Access key ID') && headers.includes('Secret access key')) formatType = 'aws_access_keys';

    let imported = 0;
    let duplicates = 0;
    let failed = 0;
    const importedSummaries = [];

    for (const row of records) {
      if (formatType === 'razorpay_keys') {
        const keyId = row.key_id;
        const secret = row.key_secret;
        if (!keyId || !secret) { failed++; continue; }
        if (db.prepare('SELECT id FROM api_keys WHERE key_id = ?').get(keyId)) { duplicates++; continue; }
        const mode = keyId.startsWith('rzp_test_') ? 'test' : 'live';
        db.prepare(`
          INSERT INTO api_keys (id, provider, label, key_id, encrypted_secret, mode, active, status)
          VALUES (?, 'razorpay', ?, ?, ?, ?, 1, 'pending')
        `).run(`key-rzp-${Date.now()}-${imported}`, `Razorpay (${mode})`, keyId, encryptSecret(secret), mode);
        imported++;
        importedSummaries.push({ provider: 'razorpay', keyId, mode });
      } else if (formatType === 'aws_access_keys') {
        const keyId = row['Access key ID'];
        const secret = row['Secret access key'];
        if (!keyId || !secret) { failed++; continue; }
        if (db.prepare('SELECT id FROM api_keys WHERE key_id = ?').get(keyId)) { duplicates++; continue; }
        db.prepare(`
          INSERT INTO api_keys (id, provider, label, key_id, encrypted_secret, mode, active, status)
          VALUES (?, 'aws_s3', 'AWS IAM Key (CSV)', ?, ?, 'production', 1, 'pending')
        `).run(`key-aws-${Date.now()}-${imported}`, keyId, encryptSecret(secret));
        imported++;
        importedSummaries.push({ provider: 'aws_s3', keyId });
      } else {
        imported++;
        importedSummaries.push(row);
      }
    }

    const importId = `csv-${Date.now()}`;
    db.prepare(`
      INSERT INTO csv_imports (id, filename, format_type, total_rows, imported_rows, duplicate_rows, failed_rows, records_json)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(importId, req.file.originalname, formatType, records.length, imported, duplicates, failed, JSON.stringify(importedSummaries));

    logAudit(req.admin.email, 'CSV_IMPORT', req.file.originalname, `Imported=${imported}, Dup=${duplicates}, Fail=${failed}`);
    res.json({ id: importId, formatType, totalRows: records.length, imported, duplicates, failed });
  } catch (err) {
    res.status(400).json({ error: `CSV import failed: ${err.message}` });
  }
});

router.get('/csv/imports', requireAdmin(), (_req, res) => {
  const rows = db.prepare('SELECT * FROM csv_imports ORDER BY created_at DESC').all();
  res.json({
    imports: rows.map((r) => ({
      id: r.id,
      filename: r.filename,
      formatType: r.format_type,
      totalRows: r.total_rows,
      importedRows: r.imported_rows,
      duplicateRows: r.duplicate_rows,
      failedRows: r.failed_rows,
      status: r.status,
      createdAt: r.created_at,
    })),
  });
});

router.delete('/csv/imports/:id', requireAdmin(['super_admin']), (req, res) => {
  db.prepare('DELETE FROM csv_imports WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// PEM Certificate Upload & Validation (never exposes private key content!)
router.post('/pem/upload', requireAdmin(['super_admin']), upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No PEM file uploaded' });
  const content = req.file.buffer.toString('utf8').trim();
  const isPem =
    /-----BEGIN (RSA PRIVATE KEY|PRIVATE KEY|EC PRIVATE KEY|PUBLIC KEY|CERTIFICATE)-----/.test(content) &&
    /-----END (RSA PRIVATE KEY|PRIVATE KEY|EC PRIVATE KEY|PUBLIC KEY|CERTIFICATE)-----/.test(content);

  if (!isPem) {
    return res.status(400).json({ error: 'Invalid PEM structure. Missing BEGIN/END PEM headers.' });
  }

  const match = content.match(/-----BEGIN ([A-Z ]+)-----/);
  const keyType = match ? match[1] : 'PRIVATE KEY';
  const fingerprint = pemFingerprint(content);
  const id = `pem-${Date.now()}`;

  db.prepare(`
    INSERT INTO pem_certificates (id, name, key_type, fingerprint, encrypted_pem, valid, active)
    VALUES (?, ?, ?, ?, ?, 1, 1)
  `).run(id, req.file.originalname, keyType, fingerprint, encryptSecret(content));

  logAudit(req.admin.email, 'UPLOAD_PEM', req.file.originalname, `Type=${keyType}, FP=${fingerprint}`);
  res.status(201).json({
    certificate: { id, name: req.file.originalname, keyType, fingerprint, valid: true, active: true },
  });
});

router.get('/pem', requireAdmin(), (_req, res) => {
  const rows = db
    .prepare('SELECT id, name, key_type, fingerprint, valid, active, uploaded_at FROM pem_certificates ORDER BY uploaded_at DESC')
    .all();
  res.json({
    certificates: rows.map((r) => ({
      id: r.id,
      name: r.name,
      keyType: r.key_type,
      fingerprint: r.fingerprint,
      valid: Boolean(r.valid),
      active: Boolean(r.active),
      uploadedAt: r.uploaded_at,
    })),
  });
});

router.delete('/pem/:id', requireAdmin(['super_admin']), (req, res) => {
  db.prepare('DELETE FROM pem_certificates WHERE id = ?').run(req.params.id);
  logAudit(req.admin.email, 'DELETE_PEM', req.params.id);
  res.json({ ok: true });
});

export default router;
