import jwt from 'jsonwebtoken';
import { db } from '../db.js';

export function getJwtSecret() {
  return process.env.JWT_SECRET || 'sweet-souls-dev-jwt-secret-9921a8f3';
}

export function signAdminToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, name: user.name, role: user.role },
    getJwtSecret(),
    { expiresIn: '12h' }
  );
}

export function requireAdmin(allowedRoles = ['super_admin', 'editor'], requiredPermission = null) {
  return (req, res, next) => {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    try {
      const payload = jwt.verify(token, getJwtSecret());
      if (!allowedRoles.includes(payload.role)) {
        return res.status(403).json({ error: 'Insufficient role permissions' });
      }
      if (payload.role === 'staff') {
        const staff = db.prepare('SELECT id, full_name, email, username, permissions_json, active FROM staff_members WHERE id = ?').get(payload.id);
        if (!staff || !staff.active) {
          return res.status(403).json({ error: 'Staff account is inactive or removed' });
        }
        const perms = JSON.parse(staff.permissions_json || '[]');
        if (requiredPermission && !perms.includes(requiredPermission)) {
          return res.status(403).json({ error: `Permission denied for module: ${requiredPermission}` });
        }
        req.admin = {
          id: staff.id,
          email: staff.email,
          username: staff.username,
          name: staff.full_name,
          role: 'staff',
          permissions: perms,
        };
      } else {
        req.admin = payload;
      }
      next();
    } catch {
      return res.status(401).json({ error: 'Invalid or expired admin token' });
    }
  };
}
