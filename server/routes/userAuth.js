import express from 'express';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import { db, logAudit } from '../db.js';
import { sendOtpEmail, sendResetPasswordEmail, sendWelcomeEmail } from '../mailer.js';
import { signUserToken, requireUser } from '../middleware/userAuth.js';
import { getJwtSecret } from '../middleware/auth.js';

function verifyOtpForTarget(cleanTarget, otp, otpToken) {
  const cleanOtp = String(otp || '').trim();
  if (!cleanOtp || !cleanTarget) return false;

  const record = db
    .prepare('SELECT * FROM otp_verifications WHERE target = ? AND used = 0 ORDER BY created_at DESC LIMIT 1')
    .get(cleanTarget);

  if (record && record.otp_hash === hashValue(cleanOtp) && new Date(record.expires_at) >= new Date()) {
    db.prepare('UPDATE otp_verifications SET used = 1 WHERE id = ?').run(record.id);
    return true;
  }

  if (otpToken) {
    try {
      const payload = jwt.verify(otpToken, getJwtSecret());
      if (
        payload?.type === 'otp_token' &&
        payload?.target === cleanTarget &&
        payload?.otpHash === hashValue(cleanOtp)
      ) {
        return true;
      }
    } catch {
      return false;
    }
  }
  return false;
}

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
      profileFor: profile.profile_for || 'Myself',
      creatorName: profile.creator_name || user.full_name || '',
      gender: profile.gender || 'Female',
      dob: profile.dob || '',
      height: profile.height || '5 ft 6 in',
      maritalStatus: profile.marital_status || 'Never Married',
      motherTongue: profile.mother_tongue || 'Tamil',
      religion: profile.religion || 'Hindu',
      caste: profile.caste || '',
      subcaste: profile.subcaste || '',
      willingAnyCaste: Boolean(profile.willing_any_caste),
      showInRecent: profile.show_in_recent !== 0,
      profileVisible: profile.profile_visible !== 0,
      city: profile.city || '',
      state: profile.state || '',
      country: profile.country || 'India',
      education: profile.education || '',
      college: profile.college || '',
      organization: profile.organization || '',
      occupation: profile.occupation || '',
      annualIncome: profile.annual_income || '',
      fatherOccupation: profile.father_occupation || '',
      motherOccupation: profile.mother_occupation || '',
      siblings: profile.siblings || '',
      familyType: profile.family_type || 'Nuclear',
      familyChildrenStatus: profile.family_children_status || 'No Children',
      familyNotes: profile.family_notes || '',
      photos: (() => {
        try {
          const parsed = JSON.parse(profile.photos_json || '[]');
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        } catch { /* ignore */ }
        return user.avatar_url ? [user.avatar_url] : [];
      })(),
      diet: profile.diet || 'Vegetarian',
      smokingHabit: profile.smoking_habit || 'Non-Smoker',
      drinkingHabit: profile.drinking_habit || 'Non-Alcoholic',
      disability: profile.disability || 'No disability',
      disabilityDetails: profile.disability_details || '',
      disabilityVisible: profile.disability_visible !== 0,
      aboutMe: profile.about_me || '',
      hobbies: JSON.parse(profile.hobbies_json || '[]'),
      interests: JSON.parse(profile.interests_json || '[]'),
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

  const otpToken = jwt.sign(
    { type: 'otp_token', target: cleanTarget, purpose, otpHash: hashValue(otp) },
    getJwtSecret(),
    { expiresIn: '10m' }
  );

  if (channel === 'email') {
    try {
      await sendOtpEmail(cleanTarget, name, otp, purpose === 'register' ? 'Registration' : 'Login');
      return res.json({ ok: true, message: `OTP sent to ${cleanTarget}`, otpToken });
    } catch (err) {
      return res.status(500).json({ error: `Failed to send OTP email: ${err.message}` });
    }
  }

  return res.json({
    ok: true,
    message: `OTP generated for ${cleanTarget}. (For inbox delivery, use Email OTP.)`,
    otpToken,
  });
});

function normalizePhone(val) {
  const digits = String(val || '').replace(/\D/g, '');
  if (digits.length > 10 && digits.startsWith('91')) return digits.slice(-10);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

// 2. Register with Email / Mobile + Password + OTP verification
router.post('/register', async (req, res) => {
  const {
    fullName,
    email,
    phone,
    password,
    confirmPassword,
    otp,
    otpToken,
    otpChannel = 'email',
    gender = 'Female',
    dob = '',
    city = '',
    profileFor = 'Myself',
    creatorName = '',
  } = req.body || {};

  if (!fullName || !password || (!email && !phone)) {
    return res.status(400).json({ error: 'Full name, password, and email or mobile are required' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }
  if (confirmPassword !== undefined && password !== confirmPassword) {
    return res.status(400).json({ error: 'Confirm Password does not match Create Password' });
  }

  const cleanEmail = email ? String(email).trim().toLowerCase() : null;
  if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return res.status(400).json({ error: 'Please enter a valid email address' });
  }
  const cleanPhone = phone ? normalizePhone(phone) : null;

  if (cleanEmail && db.prepare('SELECT id FROM users WHERE LOWER(email) = ?').get(cleanEmail)) {
    return res.status(409).json({ error: 'An account with this email already exists' });
  }
  if (cleanPhone && db.prepare("SELECT id FROM users WHERE REPLACE(REPLACE(REPLACE(phone, ' ', ''), '-', ''), '+91', '') = ?").get(cleanPhone)) {
    return res.status(409).json({ error: 'An account with this mobile number already exists' });
  }

  // Verify OTP if provided
  const otpTarget = otpChannel === 'email' ? cleanEmail : cleanPhone;
  if (otp && otpTarget) {
    if (!verifyOtpForTarget(otpTarget.toLowerCase(), otp, otpToken)) {
      return res.status(400).json({ error: 'Invalid or expired OTP' });
    }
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
    INSERT INTO user_profiles (user_id, profile_for, creator_name, gender, dob, city)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(userId, profileFor, creatorName || fullName.trim(), gender, dob, city);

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
  const { identifier, password, otp, otpToken, rememberMe = false } = req.body || {};
  if (!identifier) {
    return res.status(400).json({ error: 'Email or mobile number is required' });
  }

  const clean = String(identifier).trim().toLowerCase();
  const normPhone = normalizePhone(identifier);
  let user = db
    .prepare(
      "SELECT * FROM users WHERE LOWER(email) = ? OR phone = ? OR (? != '' AND REPLACE(REPLACE(REPLACE(phone, ' ', ''), '-', ''), '+91', '') = ?)"
    )
    .get(clean, String(identifier).trim(), normPhone, normPhone);

  if (otp) {
    if (!verifyOtpForTarget(clean, otp, otpToken)) {
      return res.status(400).json({ error: 'Invalid or expired OTP' });
    }
    if (!user && clean.includes('@')) {
      const userId = `usr-${crypto.randomBytes(8).toString('hex')}`;
      const memberId = `SSM${Math.floor(100000 + Math.random() * 899999)}`;
      db.prepare(`
        INSERT INTO users (id, member_id, full_name, email, email_verified, verified_badge, plan, status, active)
        VALUES (?, ?, ?, ?, 1, 0, 'free', 'Active', 1)
      `).run(userId, memberId, clean.split('@')[0], clean);
      db.prepare('INSERT INTO user_profiles (user_id) VALUES (?)').run(userId);
      user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    }
  } else {
    if (!user) {
      return res.status(401).json({ error: 'Invalid email/mobile or password' });
    }
    if (!user.password_hash) {
      return res.status(401).json({
        error: 'This account was created via Email OTP or Google Sign-In and has no password set yet. Sign in with Email OTP / Google, or use Forgot Password to set a password.',
      });
    }
    if (!password || !bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({ error: 'Invalid email/mobile or password' });
    }
  }

  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  if (!user.active) {
    return res.status(403).json({ error: 'Your account has been deactivated by Admin' });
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

// 4b. Continue with Google (Redirect mode for Android WebView / mobile app)
router.post('/google-redirect', express.urlencoded({ extended: true }), async (req, res) => {
  const credential = req.body?.credential;
  if (!credential) {
    return res.redirect('https://sweetsoulsmatrimony.in/?app=1&googleError=missing_credential');
  }
  try {
    const verifyRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`);
    const info = await verifyRes.json();
    if (!verifyRes.ok || !info.sub || !info.email) {
      return res.redirect('https://sweetsoulsmatrimony.in/?app=1&googleError=invalid_token');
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
      logAudit(email, 'GOOGLE_REGISTER', memberId, 'Signed up with Google (App)');
    } else {
      if (!user.active) return res.redirect('https://sweetsoulsmatrimony.in/?app=1&googleError=account_deactivated');
      db.prepare('UPDATE users SET google_id = COALESCE(google_id, ?), email_verified = 1 WHERE id = ?').run(info.sub, user.id);
      logAudit(email, 'GOOGLE_LOGIN', user.member_id, 'Signed in with Google (App)');
    }
    const { token } = createSession(user, req, true);
    res.redirect(`https://sweetsoulsmatrimony.in/?app=1&googleToken=${encodeURIComponent(token)}`);
  } catch {
    res.redirect('https://sweetsoulsmatrimony.in/?app=1&googleError=auth_failed');
  }
});

// 4c. Standard OAuth 2.0 Redirect Flow (works reliably in Android WebView & all browsers)
router.get('/google-oauth-start', (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) return res.status(500).send('Google OAuth not configured');
  const isApp = req.query.app === '1';
  const redirectUri = 'https://sweetsoulsmatrimony.in/api/user/auth/google-callback';
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    prompt: 'select_account',
    state: isApp ? 'app' : 'web',
  });
  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
});

router.get('/google-callback', async (req, res) => {
  const { code, state } = req.query;
  const appSuffix = state === 'app' ? 'app=1&' : '';
  if (!code) {
    return res.redirect(`https://sweetsoulsmatrimony.in/?${appSuffix}googleError=missing_code`);
  }
  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code: String(code),
        client_id: process.env.GOOGLE_CLIENT_ID || '',
        client_secret: process.env.GOOGLE_CLIENT_SECRET || '',
        redirect_uri: 'https://sweetsoulsmatrimony.in/api/user/auth/google-callback',
        grant_type: 'authorization_code',
      }),
    });
    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.id_token) {
      return res.redirect(`https://sweetsoulsmatrimony.in/?${appSuffix}googleError=token_exchange_failed`);
    }
    const verifyRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(tokenData.id_token)}`);
    const info = await verifyRes.json();
    if (!verifyRes.ok || !info.sub || !info.email) {
      return res.redirect(`https://sweetsoulsmatrimony.in/?${appSuffix}googleError=invalid_token`);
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
      logAudit(email, 'GOOGLE_REGISTER', memberId, 'Signed up with Google OAuth');
    } else {
      if (!user.active) return res.redirect(`https://sweetsoulsmatrimony.in/?${appSuffix}googleError=account_deactivated`);
      db.prepare('UPDATE users SET google_id = COALESCE(google_id, ?), email_verified = 1 WHERE id = ?').run(info.sub, user.id);
      logAudit(email, 'GOOGLE_LOGIN', user.member_id, 'Signed in with Google OAuth');
    }
    const { token } = createSession(user, req, true);
    res.redirect(`https://sweetsoulsmatrimony.in/?${appSuffix}googleToken=${encodeURIComponent(token)}`);
  } catch {
    res.redirect(`https://sweetsoulsmatrimony.in/?${appSuffix}googleError=auth_failed`);
  }
});

// 4d. Native React Native / Expo Google Sign-In ID Token Verification (google-auth-library)
const googleOAuthClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

router.post('/google-native', async (req, res) => {
  const { idToken } = req.body || {};
  if (!idToken) {
    return res.status(400).json({ error: 'Google idToken is required' });
  }
  try {
    const audiences = [
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_ANDROID_CLIENT_ID,
    ].filter(Boolean);
    const ticket = await googleOAuthClient.verifyIdToken({
      idToken,
      audience: audiences.length > 0 ? audiences : undefined,
    });
    const payload = ticket.getPayload();
    if (!payload?.sub || !payload?.email) {
      return res.status(401).json({ error: 'Invalid Google ID token payload' });
    }
    const email = payload.email.toLowerCase();
    let user = db.prepare('SELECT * FROM users WHERE google_id = ? OR LOWER(email) = ?').get(payload.sub, email);
    if (!user) {
      const userId = `usr-${crypto.randomBytes(8).toString('hex')}`;
      const memberId = `SSM${Math.floor(100000 + Math.random() * 899999)}`;
      db.prepare(`
        INSERT INTO users (id, member_id, full_name, email, google_id, avatar_url, email_verified, verified_badge, plan, status, active)
        VALUES (?, ?, ?, ?, ?, ?, 1, 1, 'free', 'Active', 1)
      `).run(userId, memberId, payload.name || email.split('@')[0], email, payload.sub, payload.picture || '');
      db.prepare('INSERT INTO user_profiles (user_id) VALUES (?)').run(userId);
      user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
      sendWelcomeEmail(email, user.full_name, memberId).catch(() => {});
      logAudit(email, 'GOOGLE_REGISTER', memberId, 'Signed up with Google Native SDK');
    } else {
      if (!user.active) return res.status(403).json({ error: 'Account deactivated by Admin' });
      db.prepare('UPDATE users SET google_id = COALESCE(google_id, ?), email_verified = 1 WHERE id = ?').run(payload.sub, user.id);
      logAudit(email, 'GOOGLE_LOGIN', user.member_id, 'Signed in with Google Native SDK');
    }
    const { token } = createSession(user, req, true);
    res.json({ status: 'success', token, user: buildFullUser(user.id) });
  } catch (err) {
    res.status(401).json({ error: `Google token verification failed: ${err.message}` });
  }
});

// 5. Forgot Password (Real SMTP Email with signed single-use token link)
router.post('/forgot-password', async (req, res) => {
  const { email } = req.body || {};
  if (!email || !String(email).includes('@')) {
    return res.status(400).json({ error: 'Please enter a valid email address' });
  }

  const cleanEmail = String(email).trim().toLowerCase();
  if (!checkRate(`reset:${cleanEmail}`, 6)) {
    return res.status(429).json({ error: 'Too many reset requests. Please try again later.' });
  }

  const user = db.prepare('SELECT * FROM users WHERE LOWER(email) = ?').get(cleanEmail);
  db.prepare('INSERT INTO password_reset_logs (email, event, ip) VALUES (?, ?, ?)').run(
    cleanEmail,
    user ? 'RESET_REQUESTED' : 'RESET_REQUESTED_STATELESS',
    req.ip || ''
  );

  const rawToken = jwt.sign(
    {
      type: 'password_reset',
      email: cleanEmail,
      userId: user?.id || null,
      jti: crypto.randomBytes(12).toString('hex'),
    },
    getJwtSecret(),
    { expiresIn: '30m' }
  );
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();

  if (user) {
    db.prepare(`
      INSERT INTO password_reset_tokens (id, user_id, email, token_hash, expires_at, used)
      VALUES (?, ?, ?, ?, ?, 0)
    `).run(`rst-${Date.now()}`, user.id, cleanEmail, hashValue(rawToken), expiresAt);
  }

  const origin = req.headers.origin && req.headers.origin !== 'null' ? req.headers.origin : null;
  const frontendUrl = origin || process.env.FRONTEND_URL || 'https://sweetsoulsmatrimony.in';
  const resetUrl = `${frontendUrl}/?resetToken=${encodeURIComponent(rawToken)}`;

  try {
    await sendResetPasswordEmail(cleanEmail, user?.full_name || cleanEmail.split('@')[0], resetUrl);
  } catch (err) {
    return res.status(500).json({ error: `SMTP delivery failed: ${err.message}` });
  }

  res.json({
    ok: true,
    message: `Password reset link sent to ${cleanEmail}. Check your inbox.`,
  });
});

// 6. Reset Password (validates DB or signed JWT token, updates password, invalidates old sessions)
router.post('/reset-password', (req, res) => {
  const { token, newPassword } = req.body || {};
  if (!token || !newPassword || newPassword.length < 6) {
    return res.status(400).json({ error: 'Valid token and new password (min 6 chars) are required' });
  }

  const existingRecord = db
    .prepare('SELECT * FROM password_reset_tokens WHERE token_hash = ?')
    .get(hashValue(token));

  let targetEmail = existingRecord?.email || null;
  let targetUserId = existingRecord?.user_id || null;

  if (existingRecord) {
    if (existingRecord.used || new Date(existingRecord.expires_at) < new Date()) {
      return res.status(400).json({ error: 'Reset link is invalid or has expired' });
    }
  } else {
    try {
      const payload = jwt.verify(token, getJwtSecret());
      if (payload?.type !== 'password_reset' || !payload?.email) {
        return res.status(400).json({ error: 'Reset link is invalid or has expired' });
      }
      targetEmail = String(payload.email).toLowerCase();
      targetUserId = payload.userId || null;
    } catch {
      return res.status(400).json({ error: 'Reset link is invalid or has expired' });
    }
  }

  const newHash = bcrypt.hashSync(newPassword, 10);
  let user = targetUserId
    ? db.prepare('SELECT * FROM users WHERE id = ?').get(targetUserId)
    : db.prepare('SELECT * FROM users WHERE LOWER(email) = ?').get(targetEmail);

  if (!user && targetEmail) {
    const newId = `usr-${crypto.randomBytes(8).toString('hex')}`;
    const memberId = `SSM${Math.floor(100000 + Math.random() * 899999)}`;
    db.prepare(`
      INSERT INTO users (id, member_id, full_name, email, password_hash, email_verified, verified_badge, plan, status, active)
      VALUES (?, ?, ?, ?, ?, 1, 0, 'free', 'Active', 1)
    `).run(newId, memberId, targetEmail.split('@')[0], targetEmail, newHash);
    db.prepare('INSERT INTO user_profiles (user_id) VALUES (?)').run(newId);
    user = db.prepare('SELECT * FROM users WHERE id = ?').get(newId);
  } else if (user) {
    db.prepare("UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?").run(newHash, user.id);
    db.prepare('UPDATE user_sessions SET active = 0 WHERE user_id = ?').run(user.id);
  }

  if (existingRecord) {
    db.prepare('UPDATE password_reset_tokens SET used = 1 WHERE id = ?').run(existingRecord.id);
  }
  db.prepare('INSERT INTO password_reset_logs (email, event, ip) VALUES (?, ?, ?)').run(
    targetEmail || user?.email || '',
    'PASSWORD_RESET_SUCCESS',
    req.ip || ''
  );
  logAudit(targetEmail || user?.email || '', 'PASSWORD_RESET', user?.id || '', 'Password reset via email link');

  res.json({ ok: true, message: 'Password updated! You can now sign in with your new password.' });
});

router.post('/logout', requireUser, (req, res) => {
  db.prepare('UPDATE user_sessions SET active = 0 WHERE id = ?').run(req.sessionId);
  res.json({ ok: true });
});

export default router;
