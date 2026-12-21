import express from 'express';
import crypto from 'node:crypto';
import { db, logAudit } from '../db.js';
import { requireAdmin } from '../middleware/auth.js';
import { getCache, setCache, invalidateCache } from '../redis.js';

const router = express.Router();

function formatPlan(row) {
  return {
    id: row.id,
    name: row.name,
    price: row.price,
    originalPrice: row.original_price || 0,
    discountLabel: row.discount_label || '',
    validityLabel: row.validity_label,
    validityDays: row.validity_days,
    validityUnit: row.validity_unit || 'Months',
    description: row.description,
    mostPopular: Boolean(row.most_popular),
    active: Boolean(row.active),
    limits: JSON.parse(row.limits_json || '{}'),
    benefits: JSON.parse(row.benefits_json || '[]'),
    permissions: JSON.parse(row.permissions_json || '{}'),
    durationPrices: JSON.parse(row.duration_prices_json || '{}'),
    updatedAt: row.updated_at,
  };
}

// Public active plans for User Subscription Page & Checkout
router.get('/public', async (_req, res) => {
  const cached = await getCache('plans:public');
  if (cached) return res.json({ source: 'redis', plans: cached });
  const rows = db.prepare('SELECT * FROM subscription_plans WHERE active = 1 ORDER BY price ASC').all();
  const list = rows.map(formatPlan);
  await setCache('plans:public', list, 300);
  res.json({ source: 'sqlite', plans: list });
});

// Admin: All plans (active + inactive) + live subscription analytics
router.get('/', requireAdmin(['super_admin', 'editor', 'staff']), (_req, res) => {
  const rows = db.prepare('SELECT * FROM subscription_plans ORDER BY price ASC').all();
  const plans = rows.map(formatPlan);

  const users = db.prepare('SELECT plan FROM users').all();
  const subs = db.prepare('SELECT status FROM user_subscriptions').all();
  const rev = db
    .prepare("SELECT COALESCE(SUM(amount), 0) as total FROM payment_transactions WHERE status = 'paid'")
    .get().total;

  const analytics = {
    totalPlans: plans.length,
    activePlans: plans.filter((p) => p.active).length,
    inactivePlans: plans.filter((p) => !p.active).length,
    freeMembers: users.filter((u) => !u.plan || u.plan === 'free').length,
    goldMembers: users.filter((u) => u.plan === 'gold').length,
    diamondMembers: users.filter((u) => u.plan === 'diamond').length,
    platinumMembers: users.filter((u) => u.plan === 'platinum').length,
    primeMembers: users.filter((u) => u.plan === 'prime').length,
    activeSubscriptions: subs.filter((s) => s.status === 'active').length,
    expiredSubscriptions: subs.filter((s) => s.status === 'expired').length,
    subscriptionRevenue: rev,
  };

  res.json({ plans, analytics });
});

// Admin: Create New Plan
router.post('/admin/create', requireAdmin(['super_admin', 'editor']), async (req, res) => {
  const b = req.body || {};
  if (!b.name?.trim()) return res.status(400).json({ error: 'Plan name is required' });
  const id =
    b.id?.trim().toLowerCase().replace(/[^a-z0-9_]+/g, '_') ||
    `plan_${b.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_')}_${Date.now()}`;

  const dup = db.prepare('SELECT id FROM subscription_plans WHERE id = ?').get(id);
  if (dup) return res.status(409).json({ error: 'A plan with this ID already exists' });

  const price = Math.max(0, Number(b.price) || 0);
  const validityDays = Math.max(1, Number(b.validityDays) || 90);
  const validityLabel = b.validityLabel || `${Math.round(validityDays / 30) || 1} Months`;

  db.prepare(`
    INSERT INTO subscription_plans
    (id, name, price, original_price, discount_label, validity_label, validity_days, validity_unit, description, most_popular, active, limits_json, benefits_json, permissions_json)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    b.name.trim(),
    price,
    Number(b.originalPrice) || 0,
    b.discountLabel || '',
    validityLabel,
    validityDays,
    b.validityUnit || 'Months',
    b.description || '',
    b.mostPopular ? 1 : 0,
    b.active !== false ? 1 : 0,
    JSON.stringify(b.limits || { profileViews: 300, contactViews: 40, interests: 50, dailyMessages: 50, chatAccess: true, horoscopeAccess: true, profileHighlight: false }),
    JSON.stringify(b.benefits || []),
    JSON.stringify({ ...(b.permissions || {}), voiceCall: false, videoCall: false })
  );

  await invalidateCache('plans:public');
  db.prepare('INSERT INTO subscription_audit_logs (actor, action, plan_id, details) VALUES (?, ?, ?, ?)').run(
    req.admin.email,
    'CREATE_PLAN',
    id,
    `Price=${price}`
  );
  logAudit(req.admin.email, 'CREATE_PLAN', id, b.name.trim());
  res.status(201).json({ plan: formatPlan(db.prepare('SELECT * FROM subscription_plans WHERE id = ?').get(id)) });
});

// Admin: Duplicate Plan
router.post('/admin/:id/duplicate', requireAdmin(['super_admin', 'editor']), async (req, res) => {
  const src = db.prepare('SELECT * FROM subscription_plans WHERE id = ?').get(req.params.id);
  if (!src) return res.status(404).json({ error: 'Plan not found' });
  const newId = `${src.id}_copy_${crypto.randomBytes(2).toString('hex')}`;
  db.prepare(`
    INSERT INTO subscription_plans
    (id, name, price, original_price, discount_label, validity_label, validity_days, validity_unit, description, most_popular, active, limits_json, benefits_json, permissions_json)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, ?, ?, ?)
  `).run(
    newId,
    `${src.name} (Copy)`,
    src.price,
    src.original_price,
    src.discount_label,
    src.validity_label,
    src.validity_days,
    src.validity_unit,
    src.description,
    src.limits_json,
    src.benefits_json,
    src.permissions_json
  );
  await invalidateCache('plans:public');
  res.status(201).json({ plan: formatPlan(db.prepare('SELECT * FROM subscription_plans WHERE id = ?').get(newId)) });
});

// Admin: Update Plan (Price, Validity, Benefits, Limits, Permissions, Active Status)
router.patch('/:id', requireAdmin(['super_admin', 'editor']), async (req, res) => {
  const { id } = req.params;
  const existing = db.prepare('SELECT * FROM subscription_plans WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Plan not found' });

  const b = req.body || {};
  const currentLimits = JSON.parse(existing.limits_json || '{}');
  const nextLimits = b.limits ? { ...currentLimits, ...b.limits } : currentLimits;
  const currentPerms = JSON.parse(existing.permissions_json || '{}');
  const nextPerms = b.permissions
    ? { ...currentPerms, ...b.permissions, voiceCall: false, videoCall: false }
    : currentPerms;

  const nextName = typeof b.name === 'string' && b.name.trim() ? b.name.trim() : existing.name;
  const nextPrice = typeof b.price === 'number' ? Math.max(0, b.price) : existing.price;
  const nextOrigPrice = typeof b.originalPrice === 'number' ? b.originalPrice : existing.original_price;
  const nextDiscount = typeof b.discountLabel === 'string' ? b.discountLabel : existing.discount_label;
  const nextValLabel = typeof b.validityLabel === 'string' ? b.validityLabel : existing.validity_label;
  const nextValDays = typeof b.validityDays === 'number' ? Math.max(1, b.validityDays) : existing.validity_days;
  const nextValUnit = typeof b.validityUnit === 'string' ? b.validityUnit : existing.validity_unit;
  const nextDesc = typeof b.description === 'string' ? b.description : existing.description;
  const nextActive = typeof b.active === 'boolean' ? (b.active ? 1 : 0) : existing.active;
  const nextPopular = typeof b.mostPopular === 'boolean' ? (b.mostPopular ? 1 : 0) : existing.most_popular;
  const nextBenefits = Array.isArray(b.benefits) ? JSON.stringify(b.benefits) : existing.benefits_json;

  db.prepare(`
    UPDATE subscription_plans
    SET name = ?, price = ?, original_price = ?, discount_label = ?, validity_label = ?, validity_days = ?, validity_unit = ?,
        description = ?, active = ?, most_popular = ?, limits_json = ?, benefits_json = ?, permissions_json = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    nextName,
    nextPrice,
    nextOrigPrice,
    nextDiscount,
    nextValLabel,
    nextValDays,
    nextValUnit,
    nextDesc,
    nextActive,
    nextPopular,
    JSON.stringify(nextLimits),
    nextBenefits,
    JSON.stringify(nextPerms),
    id
  );

  await invalidateCache('plans:public');
  db.prepare('INSERT INTO subscription_audit_logs (actor, action, plan_id, details) VALUES (?, ?, ?, ?)').run(
    req.admin.email,
    'UPDATE_PLAN',
    id,
    `Price=${nextPrice}, Active=${nextActive}`
  );
  logAudit(req.admin.email, 'UPDATE_PLAN', id, `Price=${nextPrice}, Active=${nextActive}`);

  const updated = db.prepare('SELECT * FROM subscription_plans WHERE id = ?').get(id);
  res.json({ plan: formatPlan(updated) });
});

// Admin: Delete Plan (safe: blocks deletion of core Free plan or plans with active subscribers)
router.delete('/admin/:id', requireAdmin(['super_admin']), async (req, res) => {
  const { id } = req.params;
  if (id === 'free') return res.status(400).json({ error: 'Cannot delete the default Free Membership plan' });
  const activeSubs = db
    .prepare("SELECT COUNT(*) as c FROM user_subscriptions WHERE plan_id = ? AND status = 'active'")
    .get(id).c;
  if (activeSubs > 0) {
    return res.status(409).json({ error: `Cannot delete plan with ${activeSubs} active subscribers. Deactivate it instead.` });
  }
  db.prepare('DELETE FROM subscription_plans WHERE id = ?').run(id);
  await invalidateCache('plans:public');
  logAudit(req.admin.email, 'DELETE_PLAN', id, '');
  res.json({ ok: true });
});

export default router;
