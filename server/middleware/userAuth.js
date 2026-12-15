import jwt from 'jsonwebtoken';
import { db } from '../db.js';

const JWT_SECRET = process.env.JWT_SECRET || 'sweet-souls-dev-jwt-secret-change-in-prod';

export function signUserToken(user, sessionId, rememberMe = false) {
  return jwt.sign(
    { id: user.id, memberId: user.member_id, email: user.email, role: user.role, sessionId },
    JWT_SECRET,
    { expiresIn: rememberMe ? '30d' : '24h' }
  );
}

export function requireUser(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Authentication required' });

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const session = db
      .prepare('SELECT id FROM user_sessions WHERE id = ? AND user_id = ? AND active = 1')
      .get(payload.sessionId, payload.id);
    if (!session) {
      return res.status(401).json({ error: 'Session expired or logged out' });
    }
    const user = db.prepare('SELECT * FROM users WHERE id = ? AND active = 1').get(payload.id);
    if (!user) return res.status(401).json({ error: 'Account inactive or deleted' });

    req.user = user;
    req.sessionId = payload.sessionId;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session token' });
  }
}
