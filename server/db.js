import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { encryptSecret } from './crypto.js';

const DATA_DIR = process.env.VERCEL
  ? path.join('/tmp', 'sweetsoul-data')
  : path.resolve(process.cwd(), 'server', 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export const db = new DatabaseSync(path.join(DATA_DIR, 'sweetsoul.db'));

export function initDatabase() {
  db.exec(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'super_admin',
      active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS frontend_sections (
      section_key TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      enabled INTEGER NOT NULL DEFAULT 1,
      fields_json TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_by TEXT NOT NULL DEFAULT 'system'
    );

    CREATE TABLE IF NOT EXISTS subscription_plans (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      price INTEGER NOT NULL,
      validity_label TEXT NOT NULL,
      validity_days INTEGER NOT NULL,
      description TEXT NOT NULL,
      most_popular INTEGER NOT NULL DEFAULT 0,
      active INTEGER NOT NULL DEFAULT 1,
      limits_json TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS members (
      id TEXT PRIMARY KEY,
      member_id TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      gender TEXT NOT NULL,
      age INTEGER NOT NULL,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      profession TEXT NOT NULL,
      verified INTEGER NOT NULL DEFAULT 1,
      match_percent INTEGER NOT NULL DEFAULT 85,
      plan TEXT NOT NULL DEFAULT 'free',
      status TEXT NOT NULL DEFAULT 'Active',
      data_json TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS api_keys (
      id TEXT PRIMARY KEY,
      provider TEXT NOT NULL,
      label TEXT NOT NULL,
      key_id TEXT NOT NULL,
      encrypted_secret TEXT NOT NULL,
      mode TEXT NOT NULL DEFAULT 'test',
      active INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'pending',
      last_tested_at TEXT,
      last_test_result TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS pem_certificates (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      key_type TEXT NOT NULL,
      fingerprint TEXT NOT NULL,
      encrypted_pem TEXT NOT NULL,
      valid INTEGER NOT NULL DEFAULT 1,
      active INTEGER NOT NULL DEFAULT 1,
      uploaded_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS csv_imports (
      id TEXT PRIMARY KEY,
      filename TEXT NOT NULL,
      format_type TEXT NOT NULL,
      total_rows INTEGER NOT NULL,
      imported_rows INTEGER NOT NULL,
      duplicate_rows INTEGER NOT NULL,
      failed_rows INTEGER NOT NULL,
      records_json TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'completed',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS payment_transactions (
      id TEXT PRIMARY KEY,
      razorpay_order_id TEXT NOT NULL,
      razorpay_payment_id TEXT,
      razorpay_signature TEXT,
      member_id TEXT NOT NULL,
      member_name TEXT NOT NULL,
      plan_id TEXT NOT NULL,
      amount INTEGER NOT NULL,
      currency TEXT NOT NULL DEFAULT 'INR',
      method TEXT DEFAULT 'Razorpay',
      status TEXT NOT NULL DEFAULT 'created',
      mode TEXT NOT NULL DEFAULT 'test',
      webhook_verified INTEGER NOT NULL DEFAULT 0,
      refund_id TEXT,
      refund_status TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      actor TEXT NOT NULL,
      action TEXT NOT NULL,
      target TEXT NOT NULL,
      details TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      member_id TEXT UNIQUE NOT NULL,
      full_name TEXT NOT NULL,
      email TEXT UNIQUE,
      phone TEXT UNIQUE,
      password_hash TEXT,
      google_id TEXT UNIQUE,
      avatar_url TEXT DEFAULT '',
      email_verified INTEGER NOT NULL DEFAULT 0,
      phone_verified INTEGER NOT NULL DEFAULT 0,
      verified_badge INTEGER NOT NULL DEFAULT 0,
      plan TEXT NOT NULL DEFAULT 'free',
      status TEXT NOT NULL DEFAULT 'Active',
      active INTEGER NOT NULL DEFAULT 1,
      role TEXT NOT NULL DEFAULT 'user',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS user_profiles (
      user_id TEXT PRIMARY KEY,
      gender TEXT DEFAULT 'Female',
      dob TEXT DEFAULT '',
      height TEXT DEFAULT '5 ft 6 in',
      marital_status TEXT DEFAULT 'Never Married',
      mother_tongue TEXT DEFAULT 'Tamil',
      religion TEXT DEFAULT 'Hindu',
      caste TEXT DEFAULT '',
      city TEXT DEFAULT '',
      state TEXT DEFAULT '',
      country TEXT DEFAULT 'India',
      education TEXT DEFAULT '',
      occupation TEXT DEFAULT '',
      annual_income TEXT DEFAULT '',
      father_occupation TEXT DEFAULT '',
      mother_occupation TEXT DEFAULT '',
      siblings TEXT DEFAULT '',
      family_type TEXT DEFAULT 'Nuclear',
      diet TEXT DEFAULT 'Vegetarian',
      about_me TEXT DEFAULT '',
      preferences_json TEXT DEFAULT '{}',
      privacy_json TEXT DEFAULT '{"photoVisibility":"subscribers","profileVisible":true}',
      notification_prefs_json TEXT DEFAULT '{"email":true,"sms":true,"matches":true}',
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS user_sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      device_info TEXT DEFAULT 'Web Browser',
      ip TEXT DEFAULT '',
      active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS otp_verifications (
      id TEXT PRIMARY KEY,
      target TEXT NOT NULL,
      channel TEXT NOT NULL,
      otp_hash TEXT NOT NULL,
      purpose TEXT NOT NULL DEFAULT 'register',
      expires_at TEXT NOT NULL,
      used INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      email TEXT NOT NULL,
      token_hash TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      used INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS email_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      to_email TEXT NOT NULL,
      subject TEXT NOT NULL,
      template TEXT NOT NULL,
      status TEXT NOT NULL,
      message_id TEXT DEFAULT '',
      error TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS password_reset_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL,
      event TEXT NOT NULL,
      ip TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  seedInitialData();
}

export function logAudit(actor, action, target, details = '') {
  db.prepare(
    'INSERT INTO audit_logs (actor, action, target, details) VALUES (?, ?, ?, ?)'
  ).run(actor, action, target, details);
}

function seedInitialData() {
  // 1. Seed default Admin user if none exists
  const adminCount = db.prepare('SELECT COUNT(*) as c FROM admin_users').get().c;
  if (adminCount === 0) {
    const email = process.env.ADMIN_EMAIL || 'admin@sweetsouls.in';
    const pass = process.env.ADMIN_PASSWORD || 'SweetAdmin@2026';
    const hash = bcrypt.hashSync(pass, 10);
    db.prepare(
      'INSERT INTO admin_users (email, password_hash, name, role) VALUES (?, ?, ?, ?)'
    ).run(email, hash, 'Sweet Souls Super Admin', 'super_admin');
  }

  // 2. Seed all Frontend Sections so Admin Panel controls every single frontend section
  const sections = [
    {
      section_key: 'splash_screen',
      title: 'Splash Screen',
      category: 'Onboarding & Entry',
      fields: {
        imageUrl: '/assets/splash.png',
        ctaText: 'Get Started',
        autoRedirectMs: 2600,
      },
    },
    {
      section_key: 'auth_hero',
      title: 'Login / Auth Hero & Banner',
      category: 'Onboarding & Entry',
      fields: {
        logoUrl: '/assets/logo.png',
        heroImageUrl: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=900&q=85',
        heading: 'Find Your Life Partner',
        subheading: 'Trusted Matrimony for Serious Relationships',
        otpButtonText: 'Send OTP',
        googleButtonText: 'Continue with Google',
        createAccountText: 'Create Account',
      },
    },
    {
      section_key: 'onboarding_wizard',
      title: '5-Step Profile Onboarding',
      category: 'Onboarding & Entry',
      fields: {
        pageTitle: 'Create Your Profile',
        step1Title: 'Basic Details',
        step1Subtitle: 'Tell us about yourself',
        step2Title: 'Education & Career',
        step3Title: 'Family Details',
        step4Title: 'Lifestyle & Location',
        step5Title: 'Partner Preferences & Photos',
      },
    },
    {
      section_key: 'home_dashboard',
      title: 'Home Dashboard & Greeting',
      category: 'Home',
      fields: {
        greetingPrefix: 'Hello,',
        completenessTitle: 'Profile Completeness',
        completenessSubtitle: 'Complete your profile to get better matches',
        recommendedTitle: 'Recommended Matches for You',
        viewAllText: 'View All',
      },
    },
    {
      section_key: 'home_upgrade_banner',
      title: 'Home Upgrade to Gold Banner',
      category: 'Home',
      fields: {
        heading: 'Upgrade to Gold',
        description: 'Unlock full access, more matches, chat and many more benefits.',
        ctaText: 'Upgrade Now',
        targetPlan: 'gold',
      },
    },
    {
      section_key: 'matches_page',
      title: 'Matches & Search Section',
      category: 'Discovery',
      fields: {
        pageTitle: 'Matches',
        searchTabLabel: 'Search',
        savedTabLabel: 'Saved Searches',
        shortlistTabLabel: 'My Shortlist',
        showGenderToggle: true,
      },
    },
    {
      section_key: 'profile_detail',
      title: 'Profile Detail View',
      category: 'Discovery',
      fields: {
        aboutHeading: 'About Me',
        sendInterestLabel: 'Send Interest',
        viewContactLabel: 'View Contact',
        contactGateText: '(Gold & above)',
      },
    },
    {
      section_key: 'interests_page',
      title: 'Interests Management',
      category: 'Connections',
      fields: {
        pageTitle: 'Interests',
        acceptLabel: 'Accept',
        declineLabel: 'Decline',
      },
    },
    {
      section_key: 'chats_page',
      title: 'Chats & Messaging',
      category: 'Connections',
      fields: {
        pageTitle: 'Chats',
        lockedChatPrompt: 'Chat is available from Silver plan and above.',
        upgradeButtonText: 'Upgrade',
      },
    },
    {
      section_key: 'subscriptions_page',
      title: 'Subscription Plans & Pricing',
      category: 'Monetization',
      fields: {
        pageTitle: 'Subscription Plans',
        heading: 'Choose a Plan that Suits You',
        subtitle: 'Unlock more features and find your perfect match faster.',
        termsLabel: 'Subscription Terms & Conditions',
        razorpayMode: 'test',
      },
    },
    {
      section_key: 'navigation_footer',
      title: 'Bottom Navigation & Header',
      category: 'Navigation',
      fields: {
        brandLogoUrl: '/assets/logo.png',
        navHome: 'Home',
        navMatches: 'Matches',
        navInterests: 'Interests',
        navChat: 'Chat',
        navProfile: 'Profile',
      },
    },
    {
      section_key: 'static_about',
      title: 'About Us Page',
      category: 'Static & Legal',
      fields: {
        heading: 'About Sweet Souls Matrimony',
        body: 'Sweet Souls Matrimony is a trusted matchmaking platform designed to help individuals and families find compatible life partners with dignity, privacy, and verified profiles.',
      },
    },
    {
      section_key: 'static_faq',
      title: 'FAQs & Support Contact',
      category: 'Static & Legal',
      fields: {
        supportEmail: 'support@sweetsouls.in',
        supportPhone: '+91 98400 12345',
        faq1Question: 'How do I verify my profile?',
        faq1Answer: 'Upload a government ID in Onboarding Step 5 or My Profile for a green verified badge.',
        faq2Question: 'When is chat unlocked?',
        faq2Answer: 'In-app chat is available for mutually accepted interests from Silver plan and above.',
      },
    },
    {
      section_key: 'static_terms',
      title: 'Terms, Privacy & Refund Policies',
      category: 'Static & Legal',
      fields: {
        termsText: 'Members must be 18+ (female) or 21+ (male). Subscription plans are valid for the selected duration with defined quotas.',
        privacyText: 'Personal details, photos, and contact numbers are protected with strict role-based and subscription-based access controls.',
        refundText: 'Subscription fees are non-refundable once contact views or chat benefits have been utilized.',
      },
    },
  ];

  const insertSection = db.prepare(`
    INSERT OR IGNORE INTO frontend_sections (section_key, title, category, enabled, fields_json)
    VALUES (?, ?, ?, 1, ?)
  `);
  for (const s of sections) {
    insertSection.run(s.section_key, s.title, s.category, JSON.stringify(s.fields));
  }

  // 3. Seed Subscription Plans
  const plansCount = db.prepare('SELECT COUNT(*) as c FROM subscription_plans').get().c;
  if (plansCount === 0) {
    const defaultPlans = [
      {
        id: 'free',
        name: 'Free Soul',
        price: 0,
        validity_label: 'Lifetime',
        validity_days: 3650,
        description: 'Create profile, basic search and limited view.',
        most_popular: 0,
        limits: { profileViews: 50, contactViews: 0, interests: 5, chatAccess: false, horoscopeAccess: false, profileHighlight: false },
      },
      {
        id: 'silver',
        name: 'Silver Soul',
        price: 999,
        validity_label: '3 Months',
        validity_days: 90,
        description: 'View more profiles, send interests, limited chat.',
        most_popular: 0,
        limits: { profileViews: 200, contactViews: 25, interests: 50, chatAccess: true, horoscopeAccess: false, profileHighlight: false },
      },
      {
        id: 'gold',
        name: 'Gold Soul',
        price: 1899,
        validity_label: '6 Months',
        validity_days: 180,
        description: 'Full profile access, view contacts, chat, horoscope, profile highlight.',
        most_popular: 1,
        limits: { profileViews: 500, contactViews: 75, interests: 150, chatAccess: true, horoscopeAccess: true, profileHighlight: true },
      },
      {
        id: 'platinum',
        name: 'Platinum Soul',
        price: 2999,
        validity_label: '12 Months',
        validity_days: 365,
        description: 'All Gold features + higher limits, priority support and more visibility.',
        most_popular: 0,
        limits: { profileViews: 1500, contactViews: 200, interests: 500, chatAccess: true, horoscopeAccess: true, profileHighlight: true },
      },
    ];
    const insPlan = db.prepare(`
      INSERT INTO subscription_plans (id, name, price, validity_label, validity_days, description, most_popular, active, limits_json)
      VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)
    `);
    for (const p of defaultPlans) {
      insPlan.run(p.id, p.name, p.price, p.validity_label, p.validity_days, p.description, p.most_popular, JSON.stringify(p.limits));
    }
  } else {
    // Ensure existing DB rows also reflect Soul plan branding
    db.prepare("UPDATE subscription_plans SET name = 'Free Soul' WHERE id = 'free' AND name = 'Free'").run();
    db.prepare("UPDATE subscription_plans SET name = 'Silver Soul' WHERE id = 'silver' AND name = 'Silver'").run();
    db.prepare("UPDATE subscription_plans SET name = 'Gold Soul' WHERE id = 'gold' AND name = 'Gold'").run();
    db.prepare("UPDATE subscription_plans SET name = 'Platinum Soul' WHERE id = 'platinum' AND name = 'Platinum'").run();
  }

  // 4. Seed API Keys from environment variables if not yet in DB (encrypted at rest!)
  const keysCount = db.prepare('SELECT COUNT(*) as c FROM api_keys').get().c;
  if (keysCount === 0) {
    const insKey = db.prepare(`
      INSERT INTO api_keys (id, provider, label, key_id, encrypted_secret, mode, active, status)
      VALUES (?, ?, ?, ?, ?, ?, 1, ?)
    `);
    if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
      insKey.run(
        'key-razorpay-test',
        'razorpay',
        'Razorpay Test Mode Key',
        process.env.RAZORPAY_KEY_ID,
        encryptSecret(process.env.RAZORPAY_KEY_SECRET),
        'test',
        'connected'
      );
    }
    if (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) {
      insKey.run(
        'key-aws-s3',
        'aws_s3',
        'AWS S3 Bucket (sweetsoul)',
        process.env.AWS_ACCESS_KEY_ID,
        encryptSecret(process.env.AWS_SECRET_ACCESS_KEY),
        'production',
        'connected'
      );
    }
  }
}
