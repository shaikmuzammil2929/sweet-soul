import express from 'express';
import { db, logAudit } from '../db.js';
import { requireAdmin } from '../middleware/auth.js';
import { getCache, setCache, invalidateCache } from '../redis.js';

const router = express.Router();

function formatSection(row) {
  return {
    sectionKey: row.section_key,
    title: row.title,
    category: row.category,
    enabled: Boolean(row.enabled),
    fields: JSON.parse(row.fields_json),
    updatedAt: row.updated_at,
    updatedBy: row.updated_by,
  };
}

// Public endpoint consumed by frontend (Redis cached)
router.get('/public', async (_req, res) => {
  const cached = await getCache('sections:public');
  if (cached) {
    return res.json({ source: 'redis', sections: cached });
  }
  const rows = db.prepare('SELECT * FROM frontend_sections ORDER BY rowid ASC').all();
  const map = {};
  for (const r of rows) {
    map[r.section_key] = formatSection(r);
  }
  await setCache('sections:public', map, 300);
  res.json({ source: 'sqlite', sections: map });
});

// Admin list all sections
router.get('/', requireAdmin(['super_admin', 'editor', 'staff'], 'content'), (_req, res) => {
  const rows = db.prepare('SELECT * FROM frontend_sections ORDER BY rowid ASC').all();
  res.json({ sections: rows.map(formatSection) });
});

// Partial field editing for any section
router.patch('/:key', requireAdmin(['super_admin', 'editor', 'staff'], 'content'), async (req, res) => {
  const { key } = req.params;
  const existing = db.prepare('SELECT * FROM frontend_sections WHERE section_key = ?').get(key);
  if (!existing) {
    return res.status(404).json({ error: 'Section not found' });
  }

  const currentFields = JSON.parse(existing.fields_json);
  const incomingFields = req.body.fields && typeof req.body.fields === 'object' ? req.body.fields : {};
  const mergedFields = { ...currentFields, ...incomingFields };

  const nextEnabled =
    typeof req.body.enabled === 'boolean' ? (req.body.enabled ? 1 : 0) : existing.enabled;
  const nextTitle = typeof req.body.title === 'string' && req.body.title.trim() ? req.body.title.trim() : existing.title;

  db.prepare(`
    UPDATE frontend_sections
    SET title = ?, enabled = ?, fields_json = ?, updated_at = datetime('now'), updated_by = ?
    WHERE section_key = ?
  `).run(nextTitle, nextEnabled, JSON.stringify(mergedFields), req.admin.email, key);

  await invalidateCache('sections:public');
  logAudit(req.admin.email, 'UPDATE_SECTION', key, `Updated fields: ${Object.keys(incomingFields).join(', ') || 'status/title'}`);

  const updated = db.prepare('SELECT * FROM frontend_sections WHERE section_key = ?').get(key);
  res.json({ section: formatSection(updated) });
});

export default router;
