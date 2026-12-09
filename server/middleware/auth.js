import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'sweet-souls-dev-jwt-secret-change-in-prod';

export function signAdminToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, name: user.name, role: user.role },
    JWT_SECRET,
    { expiresIn: '12h' }
  );
}

export function requireAdmin(allowedRoles = ['super_admin', 'editor']) {
  return (req, res, next) => {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    try {
      const payload = jwt.verify(token, JWT_SECRET);
      if (!allowedRoles.includes(payload.role)) {
        return res.status(403).json({ error: 'Insufficient role permissions' });
      }
      req.admin = payload;
      next();
    } catch {
      return res.status(401).json({ error: 'Invalid or expired admin token' });
    }
  };
}
