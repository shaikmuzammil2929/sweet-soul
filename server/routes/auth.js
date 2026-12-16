import express from 'express';
import bcrypt from 'bcryptjs';
import { db, logAudit } from '../db.js';
import { signAdminToken, requireAdmin } from '../middleware/auth.js';
import { setCache, invalidateCache } from '../redis.js';

const router = express.Router();

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const user = db.prepare('SELECT * FROM admin_users WHERE email = ? AND active = 1').get(email.trim());
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid admin credentials' });
  }

  const token = signAdminToken(user);
  await setCache(`admin:session:${user.id}`, { email: user.email, role: user.role, loginAt: new Date().toISOString() }, 43200);
  logAudit(user.email, 'LOGIN', 'admin_panel', 'Admin signed in');

  res.json({
    token,
    user: { id: user.id, email: user.email, name: user.name, role: user.role },
  });
});

router.get('/me', requireAdmin(['super_admin', 'editor', 'staff']), (req, res) => {
  res.json({ user: req.admin });
});

router.post('/logout', requireAdmin(['super_admin', 'editor', 'staff']), async (req, res) => {
  await invalidateCache(`admin:session:${req.admin.id}`);
  logAudit(req.admin.email, 'LOGOUT', 'admin_panel', 'Admin signed out');
  res.json({ ok: true });
});

export default router;
