import express from 'express';
import { db, logAudit } from '../db.js';
import { requireAdmin } from '../middleware/auth.js';
import { getCache, setCache, invalidateCache } from '../redis.js';

const router = express.Router();

function formatPlan(row) {
  return {
    id: row.id,
    name: row.name,
    price: row.price,
    validityLabel: row.validity_label,
    validityDays: row.validity_days,
    description: row.description,
    mostPopular: Boolean(row.most_popular),
    active: Boolean(row.active),
    limits: JSON.parse(row.limits_json),
    updatedAt: row.updated_at,
  };
}

router.get('/public', async (_req, res) => {
  const cached = await getCache('plans:public');
  if (cached) return res.json({ source: 'redis', plans: cached });
  const rows = db.prepare('SELECT * FROM subscription_plans ORDER BY price ASC').all();
  const list = rows.map(formatPlan);
  await setCache('plans:public', list, 300);
  res.json({ source: 'sqlite', plans: list });
});

router.get('/', requireAdmin(), (_req, res) => {
  const rows = db.prepare('SELECT * FROM subscription_plans ORDER BY price ASC').all();
  res.json({ plans: rows.map(formatPlan) });
});

router.patch('/:id', requireAdmin(), async (req, res) => {
  const { id } = req.params;
  const existing = db.prepare('SELECT * FROM subscription_plans WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Plan not found' });

  const currentLimits = JSON.parse(existing.limits_json);
  const nextLimits = req.body.limits ? { ...currentLimits, ...req.body.limits } : currentLimits;
  const nextPrice = typeof req.body.price === 'number' ? req.body.price : existing.price;
  const nextDesc = typeof req.body.description === 'string' ? req.body.description : existing.description;
  const nextActive = typeof req.body.active === 'boolean' ? (req.body.active ? 1 : 0) : existing.active;
  const nextPopular =
    typeof req.body.mostPopular === 'boolean' ? (req.body.mostPopular ? 1 : 0) : existing.most_popular;

  db.prepare(`
    UPDATE subscription_plans
    SET price = ?, description = ?, active = ?, most_popular = ?, limits_json = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(nextPrice, nextDesc, nextActive, nextPopular, JSON.stringify(nextLimits), id);

  await invalidateCache('plans:public');
  logAudit(req.admin.email, 'UPDATE_PLAN', id, `Price=${nextPrice}, Active=${nextActive}`);

  const updated = db.prepare('SELECT * FROM subscription_plans WHERE id = ?').get(id);
  res.json({ plan: formatPlan(updated) });
});

export default router;
