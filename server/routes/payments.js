import express from 'express';
import crypto from 'node:crypto';
import Razorpay from 'razorpay';
import { db, logAudit } from '../db.js';
import { decryptSecret } from '../crypto.js';
import { requireAdmin } from '../middleware/auth.js';

const router = express.Router();

function getActiveRazorpayCreds() {
  const row = db
    .prepare("SELECT * FROM api_keys WHERE provider = 'razorpay' AND active = 1 ORDER BY updated_at DESC LIMIT 1")
    .get();
  if (row) {
    return {
      keyId: row.key_id,
      keySecret: decryptSecret(row.encrypted_secret),
      mode: row.mode,
    };
  }
  return {
    keyId: process.env.RAZORPAY_KEY_ID || '',
    keySecret: process.env.RAZORPAY_KEY_SECRET || '',
    mode: (process.env.RAZORPAY_KEY_ID || '').startsWith('rzp_live_') ? 'live' : 'test',
  };
}

// Public config: exposes ONLY public keyId and mode (never secret!)
router.get('/config', (_req, res) => {
  const creds = getActiveRazorpayCreds();
  res.json({
    configured: Boolean(creds.keyId && creds.keySecret),
    keyId: creds.keyId,
    mode: creds.mode,
  });
});

// Create Razorpay Order / Hosted Payment Link on backend (validates plan + 1M/3M/6M duration server-side)
router.post('/create-order', async (req, res) => {
  const { planId, durationMonths = 1, memberId = 'SS1245689', memberName = 'Member', email = '', phone = '', hosted = false } = req.body || {};
  const plan = db.prepare('SELECT * FROM subscription_plans WHERE id = ? AND active = 1').get(planId);
  if (!plan || plan.price <= 0) {
    return res.status(400).json({ error: 'Invalid paid subscription plan' });
  }

  const durKey = String(Number(durationMonths) || 1);
  const durPrices = JSON.parse(plan.duration_prices_json || '{}');
  const baseAmount = Number(durPrices[durKey] || plan.price);
  const gstAmount = Math.round(baseAmount * 0.18);
  const totalAmount = baseAmount + gstAmount;

  const creds = getActiveRazorpayCreds();
  if (!creds.keyId || !creds.keySecret) {
    return res.status(503).json({ error: 'Razorpay credentials are not configured' });
  }

  try {
    const razorpay = new Razorpay({ key_id: creds.keyId, key_secret: creds.keySecret });
    const txnId = `txn-${Date.now()}`;

    if (hosted) {
      const cleanPhone = String(phone || '').replace(/\D/g, '').slice(-10);
      const pl = await razorpay.paymentLink.create({
        amount: totalAmount * 100,
        currency: 'INR',
        description: `Sweet Souls - ${plan.name} (${durKey} Month${durKey === '1' ? '' : 's'})`,
        reference_id: txnId,
        customer: {
          name: memberName || 'Sweet Souls Member',
          ...(email ? { email } : {}),
          ...(cleanPhone.length === 10 ? { contact: `+91${cleanPhone}` } : {}),
        },
        notify: { sms: false, email: false },
        callback_url: 'https://sweetsoulsmatrimony.in/api/payments/payment-link-callback',
        callback_method: 'get',
        notes: { txnId, planId: plan.id, durationMonths: durKey, memberId, memberName },
      });

      db.prepare(`
        INSERT INTO payment_transactions
        (id, razorpay_order_id, member_id, member_name, plan_id, amount, currency, status, mode)
        VALUES (?, ?, ?, ?, ?, ?, 'INR', 'created', ?)
      `).run(txnId, pl.id, memberId, memberName, plan.id, totalAmount, creds.mode);

      return res.json({
        transactionId: txnId,
        orderId: pl.id,
        paymentLinkUrl: pl.short_url,
        amount: totalAmount * 100,
        currency: 'INR',
        keyId: creds.keyId,
        mode: creds.mode,
        planName: `${plan.name} (${durKey} Month${durKey === '1' ? '' : 's'})`,
        durationMonths: Number(durKey),
      });
    }

    const order = await razorpay.orders.create({
      amount: totalAmount * 100, // paise
      currency: 'INR',
      receipt: `rcpt_${plan.id}_${durKey}m_${Date.now()}`,
      notes: { planId: plan.id, durationMonths: durKey, memberId, memberName },
    });

    db.prepare(`
      INSERT INTO payment_transactions
      (id, razorpay_order_id, member_id, member_name, plan_id, amount, currency, status, mode)
      VALUES (?, ?, ?, ?, ?, ?, 'INR', 'created', ?)
    `).run(txnId, order.id, memberId, memberName, plan.id, totalAmount, creds.mode);

    res.json({
      transactionId: txnId,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: creds.keyId,
      mode: creds.mode,
      planName: `${plan.name} (${durKey} Month${durKey === '1' ? '' : 's'})`,
      durationMonths: Number(durKey),
    });
  } catch (err) {
    res.status(500).json({ error: err?.error?.description || err?.message || 'Failed to create Razorpay order' });
  }
});

function verifyAndActivatePayment({ razorpay_order_id, razorpay_payment_id, razorpay_signature, method = 'Razorpay' }) {
  const creds = getActiveRazorpayCreds();
  const expected = crypto
    .createHmac('sha256', creds.keySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  const valid =
    expected.length === razorpay_signature.length &&
    crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(razorpay_signature));

  if (!valid) {
    db.prepare(`
      UPDATE payment_transactions SET status = 'failed', updated_at = datetime('now')
      WHERE razorpay_order_id = ?
    `).run(razorpay_order_id);
    return { verified: false, error: 'Invalid payment signature' };
  }

  const existingTxn = db.prepare('SELECT * FROM payment_transactions WHERE razorpay_order_id = ?').get(razorpay_order_id);
  if (existingTxn?.status === 'paid') {
    return { verified: true, duplicate: true, transaction: existingTxn };
  }

  db.prepare(`
    UPDATE payment_transactions
    SET razorpay_payment_id = ?, razorpay_signature = ?, method = ?, status = 'paid', updated_at = datetime('now')
    WHERE razorpay_order_id = ?
  `).run(razorpay_payment_id, razorpay_signature, method, razorpay_order_id);

  const txn = db.prepare('SELECT * FROM payment_transactions WHERE razorpay_order_id = ?').get(razorpay_order_id);
  if (txn?.plan_id && txn?.member_id) {
    const targetUser = db
      .prepare('SELECT id FROM users WHERE member_id = ? OR id = ?')
      .get(txn.member_id, txn.member_id);
    const planRow = db.prepare('SELECT * FROM subscription_plans WHERE id = ?').get(txn.plan_id);
    db.prepare("UPDATE users SET plan = ?, updated_at = datetime('now') WHERE member_id = ? OR id = ?").run(
      txn.plan_id,
      txn.member_id,
      txn.member_id
    );
    if (targetUser && planRow) {
      db.prepare("UPDATE user_subscriptions SET status = 'expired' WHERE user_id = ? AND status = 'active'").run(
        targetUser.id
      );
      const expiresAt = new Date(Date.now() + (Number(planRow.validity_days) || 90) * 86400000).toISOString();
      db.prepare(`
        INSERT INTO user_subscriptions (id, user_id, plan_id, plan_name, price_paid, expires_at, status)
        VALUES (?, ?, ?, ?, ?, ?, 'active')
      `).run(`sub-${Date.now()}`, targetUser.id, planRow.id, planRow.name, txn.amount, expiresAt);
    }
  }
  logAudit('payment_gateway', 'PAYMENT_VERIFIED', razorpay_payment_id, `Order=${razorpay_order_id}`);
  return { verified: true, transaction: txn };
}

// Verify Razorpay Payment Signature on backend
router.post('/verify', (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, method = 'Razorpay' } = req.body || {};
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({ error: 'Missing Razorpay verification fields' });
  }
  const result = verifyAndActivatePayment({ razorpay_order_id, razorpay_payment_id, razorpay_signature, method });
  if (!result.verified) return res.status(400).json(result);
  res.json(result);
});

// Razorpay Hosted Redirect Callback (eliminates iframe spinner hang in Android WebView)
router.post('/callback', express.urlencoded({ extended: true }), (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.redirect('https://sweetsoulsmatrimony.in/?app=1&paymentError=cancelled');
  }
  const result = verifyAndActivatePayment({ razorpay_order_id, razorpay_payment_id, razorpay_signature, method: 'Razorpay' });
  if (!result.verified) {
    return res.redirect('https://sweetsoulsmatrimony.in/?app=1&paymentError=verification_failed');
  }
  res.redirect(`https://sweetsoulsmatrimony.in/?app=1&paymentSuccess=1&plan=${encodeURIComponent(result.transaction?.plan_id || '')}`);
});

// Razorpay Payment Link Callback (GET) for Android WebView hosted checkout
router.get('/payment-link-callback', (req, res) => {
  const {
    razorpay_payment_id,
    razorpay_payment_link_id,
    razorpay_payment_link_reference_id = '',
    razorpay_payment_link_status,
    razorpay_signature,
  } = req.query;

  if (!razorpay_payment_id || !razorpay_payment_link_id || !razorpay_signature || razorpay_payment_link_status !== 'paid') {
    return res.redirect('https://sweetsoulsmatrimony.in/?app=1&paymentError=cancelled');
  }

  const creds = getActiveRazorpayCreds();
  const payload = `${razorpay_payment_link_id}|${razorpay_payment_link_reference_id}|${razorpay_payment_link_status}|${razorpay_payment_id}`;
  const expected = crypto.createHmac('sha256', creds.keySecret).update(payload).digest('hex');

  if (expected.length !== String(razorpay_signature).length || !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(String(razorpay_signature)))) {
    return res.redirect('https://sweetsoulsmatrimony.in/?app=1&paymentError=invalid_signature');
  }

  db.prepare(`
    UPDATE payment_transactions
    SET razorpay_payment_id = ?, razorpay_signature = ?, method = 'Razorpay', status = 'paid', updated_at = datetime('now')
    WHERE razorpay_order_id = ?
  `).run(String(razorpay_payment_id), String(razorpay_signature), String(razorpay_payment_link_id));

  const txn = db.prepare('SELECT * FROM payment_transactions WHERE razorpay_order_id = ?').get(String(razorpay_payment_link_id));
  if (txn?.plan_id && txn?.member_id) {
    const targetUser = db.prepare('SELECT id FROM users WHERE member_id = ? OR id = ?').get(txn.member_id, txn.member_id);
    const planRow = db.prepare('SELECT * FROM subscription_plans WHERE id = ?').get(txn.plan_id);
    db.prepare("UPDATE users SET plan = ?, updated_at = datetime('now') WHERE member_id = ? OR id = ?").run(txn.plan_id, txn.member_id, txn.member_id);
    if (targetUser && planRow) {
      db.prepare("UPDATE user_subscriptions SET status = 'expired' WHERE user_id = ? AND status = 'active'").run(targetUser.id);
      const expiresAt = new Date(Date.now() + (Number(planRow.validity_days) || 90) * 86400000).toISOString();
      db.prepare(`
        INSERT INTO user_subscriptions (id, user_id, plan_id, plan_name, price_paid, expires_at, status)
        VALUES (?, ?, ?, ?, ?, ?, 'active')
      `).run(`sub-${Date.now()}`, targetUser.id, planRow.id, planRow.name, txn.amount, expiresAt);
    }
  }
  logAudit('payment_gateway', 'PAYMENT_LINK_VERIFIED', String(razorpay_payment_id), `Link=${razorpay_payment_link_id}`);
  res.redirect(`https://sweetsoulsmatrimony.in/?app=1&paymentSuccess=1&plan=${encodeURIComponent(txn?.plan_id || '')}`);
});

// Razorpay Webhook with HMAC verification
router.post('/webhook', (req, res) => {
  const signature = req.headers['x-razorpay-signature'];
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || 'sweet_souls_webhook_secret';
  const rawBody = JSON.stringify(req.body || {});
  const expected = crypto.createHmac('sha256', webhookSecret).update(rawBody).digest('hex');

  if (!signature || signature !== expected) {
    return res.status(400).json({ error: 'Invalid webhook signature' });
  }

  const event = req.body.event;
  const paymentEntity = req.body?.payload?.payment?.entity;
  if (paymentEntity?.order_id) {
    const newStatus = event === 'payment.failed' ? 'failed' : 'paid';
    db.prepare(`
      UPDATE payment_transactions
      SET razorpay_payment_id = COALESCE(razorpay_payment_id, ?),
          status = ?, webhook_verified = 1, updated_at = datetime('now')
      WHERE razorpay_order_id = ?
    `).run(paymentEntity.id || null, newStatus, paymentEntity.order_id);
    logAudit('razorpay_webhook', event, paymentEntity.order_id, `Status=${newStatus}`);
  }
  res.json({ received: true });
});

// Admin payment history
router.get('/admin/list', requireAdmin(['super_admin', 'editor', 'staff'], 'revenue'), (_req, res) => {
  const rows = db.prepare('SELECT * FROM payment_transactions ORDER BY created_at DESC').all();
  res.json({ transactions: rows });
});

// Admin Refund
router.post('/admin/:id/refund', requireAdmin(['super_admin']), async (req, res) => {
  const txn = db.prepare('SELECT * FROM payment_transactions WHERE id = ?').get(req.params.id);
  if (!txn) return res.status(404).json({ error: 'Transaction not found' });
  if (txn.status !== 'paid' || !txn.razorpay_payment_id) {
    return res.status(400).json({ error: 'Only paid transactions with a payment ID can be refunded' });
  }

  const creds = getActiveRazorpayCreds();
  try {
    const razorpay = new Razorpay({ key_id: creds.keyId, key_secret: creds.keySecret });
    const refund = await razorpay.payments.refund(txn.razorpay_payment_id, {
      amount: txn.amount * 100,
    });
    db.prepare(`
      UPDATE payment_transactions
      SET status = 'refunded', refund_id = ?, refund_status = ?, updated_at = datetime('now')
      WHERE id = ?
    `).run(refund.id, refund.status || 'processed', txn.id);
    logAudit(req.admin.email, 'REFUND_ISSUED', txn.razorpay_payment_id, `Refund=${refund.id}`);
    res.json({ ok: true, refundId: refund.id });
  } catch (err) {
    res.status(500).json({ error: err?.error?.description || err?.message || 'Refund failed' });
  }
});

export default router;
