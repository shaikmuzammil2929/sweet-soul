import express from 'express';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db, logAudit } from '../db.js';
import { requireAdmin } from '../middleware/auth.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'sweet-souls-dev-jwt-secret-change-in-prod';

function mapStaffRow(r) {
  return {
    id: r.id,
    fullName: r.full_name,
    email: r.email,
    phone: r.phone || '',
    username: r.username,
    designation: r.designation || 'Executive',
    department: r.department || 'Operations',
    permissions: JSON.parse(r.permissions_json || '[]'),
    responsibilities: r.responsibilities || '',
    active: Boolean(r.active),
    lastLogin: r.last_login || '',
    createdAt: r.created_at,
  };
}

// Staff Login (username or email + password)
router.post('/login', (req, res) => {
  const { identifier, password } = req.body || {};
  if (!identifier || !password) {
    return res.status(400).json({ error: 'Username/email and password are required' });
  }
  const clean = String(identifier).trim().toLowerCase();
  const staff = db
    .prepare('SELECT * FROM staff_members WHERE LOWER(email) = ? OR LOWER(username) = ?')
    .get(clean, clean);

  if (!staff || !bcrypt.compareSync(password, staff.password_hash)) {
    return res.status(401).json({ error: 'Invalid staff credentials' });
  }
  if (!staff.active) {
    return res.status(403).json({ error: 'Staff account is inactive. Contact Super Admin.' });
  }

  db.prepare("UPDATE staff_members SET last_login = datetime('now') WHERE id = ?").run(staff.id);
  const permissions = JSON.parse(staff.permissions_json || '[]');
  const token = jwt.sign(
    {
      id: staff.id,
      email: staff.email,
      username: staff.username,
      name: staff.full_name,
      role: 'staff',
      permissions,
    },
    JWT_SECRET,
    { expiresIn: '12h' }
  );

  logAudit(staff.email, 'STAFF_LOGIN', staff.username, `Permissions=${permissions.join(',')}`);
  res.json({
    token,
    user: {
      id: staff.id,
      name: staff.full_name,
      email: staff.email,
      username: staff.username,
      role: 'staff',
      permissions,
    },
  });
});

// Admin-only Staff CRUD
router.get('/admin/list', requireAdmin(['super_admin', 'editor']), (_req, res) => {
  const rows = db.prepare('SELECT * FROM staff_members ORDER BY created_at DESC').all();
  res.json({ staff: rows.map(mapStaffRow) });
});

router.post('/admin/create', requireAdmin(['super_admin']), (req, res) => {
  const {
    fullName,
    email,
    phone = '',
    username,
    password,
    confirmPassword,
    designation = 'Executive',
    department = 'Operations',
    permissions = ['overview', 'profiles'],
    responsibilities = '',
    active = true,
  } = req.body || {};

  if (!fullName || !email || !username || !password) {
    return res.status(400).json({ error: 'Full name, email, username, and password are required' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Staff password must be at least 6 characters' });
  }
  if (confirmPassword !== undefined && password !== confirmPassword) {
    return res.status(400).json({ error: 'Confirm Password does not match Password' });
  }

  const cleanEmail = String(email).trim().toLowerCase();
  const cleanUser = String(username).trim().toLowerCase();
  const dup = db
    .prepare('SELECT id FROM staff_members WHERE LOWER(email) = ? OR LOWER(username) = ?')
    .get(cleanEmail, cleanUser);
  if (dup) {
    return res.status(409).json({ error: 'Staff with this email or username already exists' });
  }

  // Staff do not receive full administrator permissions by default
  const safePerms = Array.isArray(permissions) ? permissions : ['overview'];
  const id = `stf-${crypto.randomBytes(6).toString('hex')}`;
  const hash = bcrypt.hashSync(password, 10);

  db.prepare(`
    INSERT INTO staff_members
    (id, full_name, email, phone, username, password_hash, designation, department, permissions_json, responsibilities, active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    fullName.trim(),
    cleanEmail,
    String(phone).trim(),
    cleanUser,
    hash,
    designation,
    department,
    JSON.stringify(safePerms),
    responsibilities,
    active ? 1 : 0
  );

  const created = db.prepare('SELECT * FROM staff_members WHERE id = ?').get(id);
  logAudit(req.admin?.email || 'admin', 'STAFF_CREATED', cleanUser, `Dept=${department}`);
  res.status(201).json({ staff: mapStaffRow(created) });
});

router.put('/admin/:id', requireAdmin(['super_admin']), (req, res) => {
  const existing = db.prepare('SELECT * FROM staff_members WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Staff member not found' });

  const b = req.body || {};
  let nextHash = existing.password_hash;
  if (b.password) {
    if (b.password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });
    nextHash = bcrypt.hashSync(b.password, 10);
  }

  db.prepare(`
    UPDATE staff_members SET
      full_name = ?, email = ?, phone = ?, designation = ?, department = ?,
      permissions_json = ?, responsibilities = ?, active = ?, password_hash = ?,
      updated_at = datetime('now')
    WHERE id = ?
  `).run(
    b.fullName ?? existing.full_name,
    b.email ? String(b.email).trim().toLowerCase() : existing.email,
    b.phone ?? existing.phone,
    b.designation ?? existing.designation,
    b.department ?? existing.department,
    b.permissions ? JSON.stringify(b.permissions) : existing.permissions_json,
    b.responsibilities ?? existing.responsibilities,
    b.active !== undefined ? (b.active ? 1 : 0) : existing.active,
    nextHash,
    req.params.id
  );

  const updated = db.prepare('SELECT * FROM staff_members WHERE id = ?').get(req.params.id);
  logAudit(req.admin?.email || 'admin', 'STAFF_UPDATED', updated.username, '');
  res.json({ staff: mapStaffRow(updated) });
});

router.delete('/admin/:id', requireAdmin(['super_admin']), (req, res) => {
  db.prepare('DELETE FROM staff_members WHERE id = ?').run(req.params.id);
  logAudit(req.admin?.email || 'admin', 'STAFF_DELETED', req.params.id, '');
  res.json({ ok: true });
});

export default router;
