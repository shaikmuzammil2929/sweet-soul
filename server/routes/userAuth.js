import express from 'express';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { db, logAudit } from '../db.js';
import { sendOtpEmail, sendResetPasswordEmail, sendWelcomeEmail } from '../mailer.js';
import { signUserToken, requireUser } from '../middleware/userAuth.js';

const router = express.Router();

// Simple in-memory rate limit for OTP / forgot-password
const rateMap = new Map();
function checkRate(key, limit = 5, windowMs = 15 * 60 * 1000) {
  const now = Date.now();
  const list = (rateMap.get(key) || []).filter((t) => now - t < windowMs);
  if (list.length >= limit) return false;
  list.push(now);
  rateMap.set(key, list);
  return true;
}

function hashValue(val) {
  return crypto.createHash('sha256').update(String(val)).digest('hex');
}

export function buildFullUser(userId) {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  if (!user) return null;
  const profile = db.prepare('SELECT * FROM user_profiles WHERE user_id = ?').get(userId) || {};
  return {
    id: user.id,
    memberId: user.member_id,
    fullName: user.full_name,
    email: user.email || '',
    phone: user.phone || '',
    avatarUrl: user.avatar_url || '',
    emailVerified: Boolean(user.email_verified),
    phoneVerified: Boolean(user.phone_verified),
    verifiedBadge: Boolean(user.verified_badge),
    plan: user.plan,
    status: user.status,
    active: Boolean(user.active),
    createdAt: user.created_at,
    profile: {
      gender: profile.gender || 'Female',
      dob: profile.dob || '',
      height: profile.height || '5 ft 6 in',
      maritalStatus: profile.marital_status || 'Never Married',
      motherTongue: profile.mother_tongue || 'Tamil',
      religion: profile.religion || 'Hindu',
      caste: profile.caste || '',
      city: profile.city || '',
      state: profile.state || '',
      country: profile.country || 'India',
      education: profile.education || '',
      occupation: profile.occupation || '',
      annualIncome: profile.annual_income || '',
      fatherOccupation: profile.father_occupation || '',
      motherOccupation: profile.mother_occupation || '',
      siblings: profile.siblings || '',
      familyType: profile.family_type || 'Nuclear',
      diet: profile.diet || 'Vegetarian',
      aboutMe: profile.about_me || '',
      preferences: JSON.parse(profile.preferences_json || '{}'),
      privacy: JSON.parse(profile.privacy_json || '{"photoVisibility":"subscribers","profileVisible":true}'),
      notificationPrefs: JSON.parse(profile.notification_prefs_json || '{"email":true,"sms":true,"matches":true}'),
    },
  };
}

function createSession(user, req, rememberMe = false) {
  const sessionId = `sess-${crypto.randomBytes(12).toString('hex')}`;
  const ua = req.headers['user-agent']?.slice(0, 120) || 'Web Browser';
  const ip = req.ip || req.socket?.remoteAddress || '';
  db.prepare('INSERT INTO user_sessions (id, user_id, device_info, ip, active) VALUES (?, ?, ?, ?, 1)').run(
    sessionId,
    user.id,
    ua,
    ip
  );
  const token = signUserToken(user, sessionId, rememberMe);
  return { token, sessionId };
}

// 1. Send Real OTP via SMTP Email (or mobile)
router.post('/send-otp', async (req, res) => {
  const { target, channel = 'email', purpose = 'register', name = 'Member' } = req.body || {};
  if (!target) return res.status(400).json({ error: 'Email or mobile number is required' });
  const cleanTarget = String(target).trim().toLowerCase();

  if (!checkRate(`otp:${cleanTarget}`, 6)) {
    return res.status(429).json({ error: 'Too many OTP requests. Please try again in 15 minutes.' });
  }

  const otp = String(crypto.randomInt(100000, 999999));
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();
  const id = `otp-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;

  db.prepare(`
    INSERT INTO otp_verifications (id, target, channel, otp_hash, purpose, expires_at, used)
    VALUES (?, ?, ?, ?, ?, ?, 0)
  `).run(id, cleanTarget, channel, hashValue(otp), purpose, expiresAt);

  if (channel === 'email') {
    try {
      await sendOtpEmail(cleanTarget, name, otp, purpose === 'register' ? 'Registration' : 'Login');
      return res.json({ ok: true, message: `OTP sent to ${cleanTarget}` });
    } catch (err) {
      return res.status(500).json({ error: `Failed to send OTP email: ${err.message}` });
    }
  }

  // Mobile OTP recorded in DB (if SMS gateway is not configured, return clear info)
  return res.json({
    ok: true,
    message: `OTP generated for ${cleanTarget}. (For inbox delivery, use Email OTP.)`,
  });
});

// 2. Register with Email / Mobile + Password + OTP verification
router.post('/register', async (req, res) => {
  const {
    fullName,
    email,
    phone,
    password,
    otp,
    otpChannel = 'email',
    gender = 'Female',
    dob = '',
    city = '',
  } = req.body || {};

  if (!fullName || !password || (!email && !phone)) {
    return res.status(400).json({ error: 'Full name, password, and email or mobile are required' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }

  const cleanEmail = email ? String(email).trim().toLowerCase() : null;
  const cleanPhone = phone ? String(phone).trim() : null;

  if (cleanEmail && db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail)) {
    return res.status(409).json({ error: 'An account with this email already exists' });
  }
  if (cleanPhone && db.prepare('SELECT id FROM users WHERE phone = ?').get(cleanPhone)) {
    return res.status(409).json({ error: 'An account with this mobile number already exists' });
  }

  // Verify OTP if provided
  const otpTarget = otpChannel === 'email' ? cleanEmail : cleanPhone;
  if (otp && otpTarget) {
    const record = db
      .prepare('SELECT * FROM otp_verifications WHERE target = ? AND used = 0 ORDER BY created_at DESC LIMIT 1')
      .get(otpTarget.toLowerCase());
    if (!record || record.otp_hash !== hashValue(String(otp).trim()) || new Date(record.expires_at) < new Date()) {
      return res.status(400).json({ error: 'Invalid or expired OTP' });
    }
    db.prepare('UPDATE otp_verifications SET used = 1 WHERE id = ?').run(record.id);
  } else if (otpTarget && otpChannel === 'email') {
    return res.status(400).json({ error: 'Please enter the Email OTP sent to your inbox' });
  }

  const userId = `usr-${crypto.randomBytes(8).toString('hex')}`;
  const memberId = `SSM${Math.floor(100000 + Math.random() * 899999)}`;
  const passwordHash = bcrypt.hashSync(password, 10);

  db.prepare(`
    INSERT INTO users (id, member_id, full_name, email, phone, password_hash, email_verified, phone_verified, verified_badge, plan, status, active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 'free', 'Active', 1)
  `).run(
    userId,
    memberId,
    fullName.trim(),
    cleanEmail,
    cleanPhone,
    passwordHash,
    otp && otpChannel === 'email' ? 1 : 0,
    otp && otpChannel === 'mobile' ? 1 : 0
  );

  db.prepare(`
    INSERT INTO user_profiles (user_id, gender, dob, city)
    VALUES (?, ?, ?, ?)
  `).run(userId, gender, dob, city);

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  const { token } = createSession(user, req, true);
  logAudit(cleanEmail || cleanPhone, 'USER_REGISTER', memberId, 'New user registered');

  if (cleanEmail) {
    sendWelcomeEmail(cleanEmail, fullName.trim(), memberId).catch(() => {});
  }

  res.status(201).json({ token, user: buildFullUser(userId) });
});

// 3. Login with Email/Mobile + Password OR Email + OTP
router.post('/login', (req, res) => {
  const { identifier, password, otp, rememberMe = false } = req.body || {};
  if (!identifier) {
    return res.status(400).json({ error: 'Email or mobile number is required' });
  }

  const clean = String(identifier).trim().toLowerCase();
  const user = db.prepare('SELECT * FROM users WHERE LOWER(email) = ? OR phone = ?').get(clean, String(identifier).trim());
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  if (!user.active) {
    return res.status(403).json({ error: 'Your account has been deactivated by Admin' });
  }

  if (otp) {
    const record = db
      .prepare('SELECT * FROM otp_verifications WHERE target = ? AND used = 0 ORDER BY created_at DESC LIMIT 1')
      .get(clean);
    if (!record || record.otp_hash !== hashValue(String(otp).trim()) || new Date(record.expires_at) < new Date()) {
      return res.status(400).json({ error: 'Invalid or expired OTP' });
    }
    db.prepare('UPDATE otp_verifications SET used = 1 WHERE id = ?').run(record.id);
  } else {
    if (!password || !user.password_hash || !bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({ error: 'Invalid email/mobile or password' });
    }
  }

  const { token } = createSession(user, req, Boolean(rememberMe));
  logAudit(user.email || user.phone, 'USER_LOGIN', user.member_id, 'User logged in');
  res.json({ token, user: buildFullUser(user.id) });
});

// 4. Continue with Google (Real Google ID Token verification)
router.post('/google', async (req, res) => {
  const { credential } = req.body || {};
  if (!credential) {
    return res.status(400).json({ error: 'Google credential token is required' });
  }

  try {
    const verifyRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`);
    const info = await verifyRes.json();
    if (!verifyRes.ok || !info.sub || !info.email) {
      return res.status(401).json({ error: 'Invalid Google sign-in token' });
    }
    const expectedClientId = process.env.GOOGLE_CLIENT_ID;
    if (expectedClientId && info.aud !== expectedClientId) {
      return res.status(401).json({ error: 'Google token audience mismatch' });
    }

    const email = info.email.toLowerCase();
    let user = db.prepare('SELECT * FROM users WHERE google_id = ? OR LOWER(email) = ?').get(info.sub, email);

    if (!user) {
      const userId = `usr-${crypto.randomBytes(8).toString('hex')}`;
      const memberId = `SSM${Math.floor(100000 + Math.random() * 899999)}`;
      db.prepare(`
        INSERT INTO users (id, member_id, full_name, email, google_id, avatar_url, email_verified, verified_badge, plan, status, active)
        VALUES (?, ?, ?, ?, ?, ?, 1, 1, 'free', 'Active', 1)
      `).run(userId, memberId, info.name || email.split('@')[0], email, info.sub, info.picture || '');
      db.prepare('INSERT INTO user_profiles (user_id) VALUES (?)').run(userId);
      user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
      sendWelcomeEmail(email, user.full_name, memberId).catch(() => {});
      logAudit(email, 'GOOGLE_REGISTER', memberId, 'Signed up with Google');
    } else {
      if (!user.active) return res.status(403).json({ error: 'Account deactivated by Admin' });
      db.prepare('UPDATE users SET google_id = COALESCE(google_id, ?), email_verified = 1 WHERE id = ?').run(info.sub, user.id);
      logAudit(email, 'GOOGLE_LOGIN', user.member_id, 'Signed in with Google');
    }

    const { token } = createSession(user, req, true);
    res.json({ token, user: buildFullUser(user.id) });
  } catch (err) {
    res.status(500).json({ error: `Google authentication failed: ${err.message}` });
  }
});

// 5. Forgot Password (Real SMTP Email with single-use token link)
router.post('/forgot-password', async (req, res) => {
  const { email } = req.body || {};
  if (!email) return res.status(400).json({ error: 'Please enter your registered email address' });

  const cleanEmail = String(email).trim().toLowerCase();
  if (!checkRate(`reset:${cleanEmail}`, 4)) {
    return res.status(429).json({ error: 'Too many reset requests. Please try again later.' });
  }

  const user = db.prepare('SELECT * FROM users WHERE LOWER(email) = ?').get(cleanEmail);
  db.prepare('INSERT INTO password_reset_logs (email, event, ip) VALUES (?, ?, ?)').run(
    cleanEmail,
    user ? 'RESET_REQUESTED' : 'RESET_UNKNOWN_EMAIL',
    req.ip || ''
  );

  if (user) {
    const rawToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();
    db.prepare(`
      INSERT INTO password_reset_tokens (id, user_id, email, token_hash, expires_at, used)
      VALUES (?, ?, ?, ?, ?, 0)
    `).run(`rst-${Date.now()}`, user.id, cleanEmail, hashValue(rawToken), expiresAt);

    const frontendUrl = req.headers.origin || process.env.FRONTEND_URL || 'https://sweet-soul-ten.vercel.app';
    const resetUrl = `${frontendUrl}/?resetToken=${rawToken}`;

    try {
      await sendResetPasswordEmail(cleanEmail, user.full_name, resetUrl);
    } catch (err) {
      return res.status(500).json({ error: `SMTP delivery failed: ${err.message}` });
    }
  }

  // Generic safe response (does not leak account existence)
  res.json({
    ok: true,
    message: 'If an account exists for this email, a password reset link has been sent to your inbox.',
  });
});

// 6. Reset Password (validates single-use token, updates password, invalidates old sessions)
router.post('/reset-password', (req, res) => {
  const { token, newPassword } = req.body || {};
  if (!token || !newPassword || newPassword.length < 6) {
    return res.status(400).json({ error: 'Valid token and new password (min 6 chars) are required' });
  }

  const record = db
    .prepare('SELECT * FROM password_reset_tokens WHERE token_hash = ? AND used = 0')
    .get(hashValue(token));

  if (!record || new Date(record.expires_at) < new Date()) {
    return res.status(400).json({ error: 'Reset link is invalid or has expired' });
  }

  const newHash = bcrypt.hashSync(newPassword, 10);
  db.prepare("UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?").run(newHash, record.user_id);
  db.prepare('UPDATE password_reset_tokens SET used = 1 WHERE id = ?').run(record.id);
  db.prepare('UPDATE user_sessions SET active = 0 WHERE user_id = ?').run(record.user_id);
  db.prepare('INSERT INTO password_reset_logs (email, event, ip) VALUES (?, ?, ?)').run(
    record.email,
    'PASSWORD_RESET_SUCCESS',
    req.ip || ''
  );
  logAudit(record.email, 'PASSWORD_RESET', record.user_id, 'Password reset via email link');

  res.json({ ok: true, message: 'Password updated! You can now sign in with your new password.' });
});

router.post('/logout', requireUser, (req, res) => {
  db.prepare('UPDATE user_sessions SET active = 0 WHERE id = ?').run(req.sessionId);
  res.json({ ok: true });
});

export default router;
