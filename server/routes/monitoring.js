import express from 'express';
import { db } from '../db.js';
import { requireAdmin } from '../middleware/auth.js';
import { getRedisStatus, testRedisConnection } from '../redis.js';

const router = express.Router();

router.get('/', requireAdmin(['super_admin', 'editor', 'staff'], 'dashboard'), (_req, res) => {
  const redis = getRedisStatus();
  let dbOk = false;
  try {
    db.prepare('SELECT 1').get();
    dbOk = true;
  } catch {
    dbOk = false;
  }

  const rzpKey = db.prepare("SELECT status, mode, active, last_tested_at FROM api_keys WHERE provider = 'razorpay' AND active = 1 LIMIT 1").get();
  const awsKey = db.prepare("SELECT status, active, last_tested_at FROM api_keys WHERE provider = 'aws_s3' AND active = 1 LIMIT 1").get();
  const csvCount = db.prepare('SELECT COUNT(*) as c FROM csv_imports').get().c;
  const pemCount = db.prepare('SELECT COUNT(*) as c FROM pem_certificates WHERE valid = 1 AND active = 1').get().c;
  const webhookCount = db.prepare('SELECT COUNT(*) as c FROM payment_transactions WHERE webhook_verified = 1').get().c;
  const auditLogs = db.prepare('SELECT * FROM audit_logs ORDER BY id DESC LIMIT 25').all();

  res.json({
    services: {
      backendApi: { status: 'connected', detail: 'Express REST API running' },
      database: { status: dbOk ? 'connected' : 'error', detail: 'SQLite (server/data/sweetsoul.db)' },
      redis: {
        status: redis.status,
        detail: redis.lastError ? `${redis.urlMasked} (${redis.lastError})` : redis.urlMasked,
      },
      razorpay: {
        status: rzpKey ? rzpKey.status : 'disconnected',
        detail: rzpKey ? `Mode: ${rzpKey.mode.toUpperCase()}` : 'No active key',
      },
      awsS3: {
        status: awsKey ? awsKey.status : 'pending',
        detail: awsKey ? `Bucket: ${process.env.AWS_S3_BUCKET || 'sweetsoul'}` : 'Not configured',
      },
      csvImport: {
        status: csvCount > 0 ? 'connected' : 'pending',
        detail: `${csvCount} import batch(es) recorded`,
      },
      pemCerts: {
        status: pemCount > 0 ? 'connected' : 'pending',
        detail: `${pemCount} active PEM certificate(s)`,
      },
      webhook: {
        status: process.env.RAZORPAY_WEBHOOK_SECRET ? 'connected' : 'pending',
        detail: `${webhookCount} verified webhook event(s)`,
      },
    },
    redisLogs: redis.logs,
    auditLogs,
  });
});

router.post('/test-redis', requireAdmin(), async (_req, res) => {
  const result = await testRedisConnection();
  res.json(result);
});

export default router;
