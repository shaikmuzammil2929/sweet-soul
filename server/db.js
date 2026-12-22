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

    CREATE TABLE IF NOT EXISTS religions (
      id TEXT PRIMARY KEY,
      name TEXT UNIQUE NOT NULL,
      active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS castes (
      id TEXT PRIMARY KEY,
      religion_id TEXT NOT NULL,
      name TEXT NOT NULL,
      active INTEGER NOT NULL DEFAULT 1,
      UNIQUE(religion_id, name),
      FOREIGN KEY (religion_id) REFERENCES religions(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS user_shortlists (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      target_profile_id TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, target_profile_id)
    );

    CREATE TABLE IF NOT EXISTS user_saved_searches (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      summary TEXT DEFAULT '',
      filters_json TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS user_viewed_profiles (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      target_profile_id TEXT NOT NULL,
      viewed_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, target_profile_id)
    );

    CREATE TABLE IF NOT EXISTS staff_members (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT DEFAULT '',
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      designation TEXT DEFAULT 'Executive',
      department TEXT DEFAULT 'Operations',
      permissions_json TEXT NOT NULL DEFAULT '[]',
      responsibilities TEXT DEFAULT '',
      active INTEGER NOT NULL DEFAULT 1,
      last_login TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS db_backups (
      id TEXT PRIMARY KEY,
      label TEXT NOT NULL,
      snapshot_json TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS user_interests (
      id TEXT PRIMARY KEY,
      from_user_id TEXT NOT NULL,
      to_profile_id TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS user_messages (
      id TEXT PRIMARY KEY,
      from_user_id TEXT NOT NULL,
      to_profile_id TEXT NOT NULL,
      sender_name TEXT DEFAULT '',
      sender_avatar TEXT DEFAULT '',
      text TEXT NOT NULL,
      read_at INTEGER DEFAULT NULL,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS user_notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'general',
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      read INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_messages_pair ON user_messages(from_user_id, to_profile_id, created_at);
    CREATE INDEX IF NOT EXISTS idx_notifications_user ON user_notifications(user_id, created_at);

    CREATE TABLE IF NOT EXISTS user_subscriptions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      plan_id TEXT NOT NULL,
      plan_name TEXT NOT NULL,
      price_paid INTEGER NOT NULL DEFAULT 0,
      started_at TEXT NOT NULL DEFAULT (datetime('now')),
      expires_at TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active',
      FOREIGN KEY (plan_id) REFERENCES subscription_plans(id)
    );

    CREATE TABLE IF NOT EXISTS mobile_number_view_usage (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      subscription_id TEXT DEFAULT '',
      target_profile_id TEXT NOT NULL,
      viewed_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, target_profile_id)
    );

    CREATE TABLE IF NOT EXISTS subscription_audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      actor TEXT NOT NULL,
      action TEXT NOT NULL,
      plan_id TEXT NOT NULL,
      details TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_user_subs_user ON user_subscriptions(user_id, status);
    CREATE INDEX IF NOT EXISTS idx_mobile_usage_user ON mobile_number_view_usage(user_id);

    CREATE TABLE IF NOT EXISTS support_tickets (
      id TEXT PRIMARY KEY,
      user_id TEXT DEFAULT '',
      subject TEXT NOT NULL,
      category TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Open',
      admin_reply TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS profile_reports (
      id TEXT PRIMARY KEY,
      reporter_id TEXT NOT NULL,
      reported_user_id TEXT NOT NULL,
      reported_user_name TEXT NOT NULL DEFAULT '',
      reported_member_id TEXT NOT NULL DEFAULT '',
      reason TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      evidence_url TEXT DEFAULT '',
      red_flag INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'New',
      admin_notes TEXT NOT NULL DEFAULT '',
      reviewed_by TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS id_verifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      member_id TEXT NOT NULL DEFAULT '',
      full_name TEXT NOT NULL DEFAULT '',
      doc_type TEXT NOT NULL,
      doc_number_masked TEXT DEFAULT '',
      doc_url TEXT NOT NULL,
      dob_claimed TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Pending',
      rejection_reason TEXT DEFAULT '',
      reviewed_by TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS gold_coin_campaign (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      title TEXT NOT NULL DEFAULT 'First 10 Couples – Gold Coin Gift',
      banner_text TEXT NOT NULL DEFAULT 'New Year Special – Gold Coin Gift for the First 10 Successful Couples!',
      description TEXT NOT NULL DEFAULT 'The first 10 eligible couples who successfully complete their marriage through Sweet Souls Matrimony will receive a special personalized gold coin gift.',
      image_url TEXT DEFAULT '',
      start_date TEXT DEFAULT '2026-12-20',
      end_date TEXT DEFAULT '2027-03-31',
      max_couples INTEGER NOT NULL DEFAULT 10,
      approved_couples INTEGER NOT NULL DEFAULT 0,
      terms_text TEXT DEFAULT 'Applicable to the first 10 verified couples who met and married via Sweet Souls Matrimony, subject to admin document verification.',
      active INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS gold_coin_claims (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      member_id TEXT NOT NULL DEFAULT '',
      couple_names TEXT NOT NULL,
      partner_member_id TEXT DEFAULT '',
      marriage_date TEXT DEFAULT '',
      proof_url TEXT DEFAULT '',
      notes TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Pending',
      reviewed_by TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  const ensureColumn = (table, col, def) => {
    const cols = db.prepare(`PRAGMA table_info(${table})`).all().map((c) => c.name);
    if (!cols.includes(col)) {
      db.exec(`ALTER TABLE ${table} ADD COLUMN ${col} ${def}`);
    }
  };
  ensureColumn('user_profiles', 'profile_for', "TEXT DEFAULT 'Myself'");
  ensureColumn('user_profiles', 'creator_name', "TEXT DEFAULT ''");
  ensureColumn('user_profiles', 'willing_any_caste', 'INTEGER NOT NULL DEFAULT 0');
  ensureColumn('user_profiles', 'subcaste', "TEXT DEFAULT ''");
  ensureColumn('user_profiles', 'show_in_recent', 'INTEGER NOT NULL DEFAULT 1');
  ensureColumn('user_profiles', 'profile_visible', 'INTEGER NOT NULL DEFAULT 1');
  ensureColumn('user_profiles', 'hobbies_json', "TEXT DEFAULT '[]'");
  ensureColumn('user_profiles', 'interests_json', "TEXT DEFAULT '[]'");
  ensureColumn('user_profiles', 'college', "TEXT DEFAULT ''");
  ensureColumn('user_profiles', 'disability', "TEXT DEFAULT 'No disability'");
  ensureColumn('user_profiles', 'disability_details', "TEXT DEFAULT ''");
  ensureColumn('user_profiles', 'disability_visible', 'INTEGER NOT NULL DEFAULT 1');
  ensureColumn('user_profiles', 'family_children_status', "TEXT DEFAULT 'No Children'");
  ensureColumn('user_profiles', 'family_notes', "TEXT DEFAULT ''");
  ensureColumn('user_profiles', 'organization', "TEXT DEFAULT ''");
  ensureColumn('user_profiles', 'photos_json', "TEXT DEFAULT '[]'");
  ensureColumn('user_profiles', 'drinking_habit', "TEXT DEFAULT 'Non-Alcoholic'");
  ensureColumn('user_profiles', 'smoking_habit', "TEXT DEFAULT 'Non-Smoker'");
  ensureColumn('subscription_plans', 'duration_prices_json', "TEXT DEFAULT '{}'");
  ensureColumn('users', 'last_active_at', 'INTEGER DEFAULT 0');
  ensureColumn('users', 'presence_visible', 'INTEGER NOT NULL DEFAULT 1');
  ensureColumn('users', 'expo_push_token', "TEXT DEFAULT ''");
  ensureColumn('user_messages', 'sender_name', "TEXT DEFAULT ''");
  ensureColumn('user_messages', 'sender_avatar', "TEXT DEFAULT ''");
  ensureColumn('user_messages', 'read_at', 'INTEGER DEFAULT NULL');
  ensureColumn('subscription_plans', 'original_price', 'INTEGER DEFAULT 0');
  ensureColumn('subscription_plans', 'discount_label', "TEXT DEFAULT ''");
  ensureColumn('subscription_plans', 'validity_unit', "TEXT DEFAULT 'Months'");
  ensureColumn('subscription_plans', 'benefits_json', "TEXT DEFAULT '[]'");
  ensureColumn('subscription_plans', 'permissions_json', "TEXT DEFAULT '{}'");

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

  // 3. Seed 6 Branded Subscription Plans (Free Soul, Silver Souls, Golden Soul, Diamond Soul, Platinum Soul, Prime Soul)
  db.prepare("UPDATE subscription_plans SET active = 0 WHERE id IN ('assisted', 'till_u_marry')").run();
  const hasBrandedSilver = db.prepare("SELECT id FROM subscription_plans WHERE id = 'silver' AND name = 'Silver Souls'").get();
  if (!hasBrandedSilver) {
    const defaultPlans = [
      {
        id: 'free',
        name: 'Free Soul',
        price: 0,
        original_price: 0,
        discount_label: '',
        validity_label: '7 Days',
        validity_days: 7,
        validity_unit: 'Days',
        description: '7-day complimentary trial with profile creation, photo upload & up to 10 profile views.',
        most_popular: 0,
        duration_prices: { '1': 0, '3': 0, '6': 0 },
        limits: { profileViews: 10, contactViews: 0, interests: 5, dailyMessages: 0, chatAccess: false, horoscopeAccess: false, profileHighlight: false },
        benefits: ['7 Days Validity', 'View up to 10 Profiles', 'Create Matrimony Profile & Photos', 'Basic Search & Shortlist', 'Contact Numbers Hidden'],
        permissions: { profileCreation: true, photoUpload: true, profileViewing: true, mobileViewing: false, personalChat: false, priorityVisibility: false, advancedSearch: false, shortlist: true, premiumBadge: false, matchingRecommendations: true, horoscopeAccess: false, voiceCall: false, videoCall: false },
      },
      {
        id: 'silver',
        name: 'Silver Souls',
        price: 999,
        original_price: 1499,
        discount_label: 'Starter',
        validity_label: '1 Month',
        validity_days: 30,
        validity_unit: 'Months',
        description: 'Essential membership with 1, 3, or 6 month options, direct chat & contact views.',
        most_popular: 0,
        duration_prices: { '1': 999, '3': 2499, '6': 4499 },
        limits: { profileViews: 150, contactViews: 20, interests: 30, dailyMessages: 30, chatAccess: true, horoscopeAccess: true, profileHighlight: false },
        benefits: ['1M ₹999 • 3M ₹2,499 • 6M ₹4,499', 'View 20 Unique Mobile Numbers', 'Direct Personal Chat Access', 'Up to 150 Profile Views', 'Silver Souls Member Badge'],
        permissions: { profileCreation: true, photoUpload: true, profileViewing: true, mobileViewing: true, personalChat: true, priorityVisibility: false, advancedSearch: false, shortlist: true, premiumBadge: true, matchingRecommendations: true, horoscopeAccess: true, voiceCall: false, videoCall: false },
      },
      {
        id: 'gold',
        name: 'Golden Soul',
        price: 1999,
        original_price: 2999,
        discount_label: 'Recommended',
        validity_label: '1 Month',
        validity_days: 30,
        validity_unit: 'Months',
        description: 'Recommended plan with priority visibility, personal chat & generous contact unlocks.',
        most_popular: 1,
        duration_prices: { '1': 1999, '3': 4999, '6': 8999 },
        limits: { profileViews: 400, contactViews: 45, interests: 75, dailyMessages: 75, chatAccess: true, horoscopeAccess: true, profileHighlight: true },
        benefits: ['1M ₹1,999 • 3M ₹4,999 • 6M ₹8,999', 'View 45 Unique Mobile Numbers', 'Priority Profile Visibility', 'Direct Personal Chat & Horoscope', 'Golden Soul Recommended Badge'],
        permissions: { profileCreation: true, photoUpload: true, profileViewing: true, mobileViewing: true, personalChat: true, priorityVisibility: true, advancedSearch: true, shortlist: true, premiumBadge: true, matchingRecommendations: true, horoscopeAccess: true, voiceCall: false, videoCall: false },
      },
      {
        id: 'diamond',
        name: 'Diamond Soul',
        price: 3999,
        original_price: 4999,
        discount_label: 'Popular',
        validity_label: '1 Month',
        validity_days: 30,
        validity_unit: 'Months',
        description: 'Enhanced matchmaking visibility, advanced search filters & higher contact views.',
        most_popular: 0,
        duration_prices: { '1': 3999, '3': 9999, '6': 17999 },
        limits: { profileViews: 800, contactViews: 80, interests: 150, dailyMessages: 150, chatAccess: true, horoscopeAccess: true, profileHighlight: true },
        benefits: ['1M ₹3,999 • 3M ₹9,999 • 6M ₹17,999', 'View 80 Unique Mobile Numbers', 'Enhanced Search & Visibility', 'Unlimited Chat with Matches', 'Diamond Soul Badge'],
        permissions: { profileCreation: true, photoUpload: true, profileViewing: true, mobileViewing: true, personalChat: true, priorityVisibility: true, advancedSearch: true, shortlist: true, premiumBadge: true, matchingRecommendations: true, horoscopeAccess: true, voiceCall: false, videoCall: false },
      },
      {
        id: 'platinum',
        name: 'Platinum Soul',
        price: 5999,
        original_price: 7499,
        discount_label: 'Premium',
        validity_label: '1 Month',
        validity_days: 30,
        validity_unit: 'Months',
        description: 'Top-tier visibility boost, profile highlighting & high contact viewing quota.',
        most_popular: 0,
        duration_prices: { '1': 5999, '3': 14999, '6': 26999 },
        limits: { profileViews: 2000, contactViews: 150, interests: 300, dailyMessages: 300, chatAccess: true, horoscopeAccess: true, profileHighlight: true },
        benefits: ['1M ₹5,999 • 3M ₹14,999 • 6M ₹26,999', 'View 150 Unique Mobile Numbers', 'Featured Profile Highlighting', 'Top Search Ranking', 'Platinum Soul Badge'],
        permissions: { profileCreation: true, photoUpload: true, profileViewing: true, mobileViewing: true, personalChat: true, priorityVisibility: true, advancedSearch: true, shortlist: true, premiumBadge: true, matchingRecommendations: true, horoscopeAccess: true, voiceCall: false, videoCall: false },
      },
      {
        id: 'prime',
        name: 'Prime Soul',
        price: 9999,
        original_price: 12999,
        discount_label: 'VIP Elite',
        validity_label: '1 Month',
        validity_days: 30,
        validity_unit: 'Months',
        description: 'Ultimate VIP matchmaking access with maximum visibility & priority support.',
        most_popular: 0,
        duration_prices: { '1': 9999, '3': 24999, '6': 44999 },
        limits: { profileViews: 9999, contactViews: 999, interests: 999, dailyMessages: 999, chatAccess: true, horoscopeAccess: true, profileHighlight: true },
        benefits: ['1M ₹9,999 • 3M ₹24,999 • 6M ₹44,999', 'Unlimited Contact Views (Fair Use)', 'Highest Featured Visibility', 'VIP Priority Matchmaking', 'Prime Soul Elite Badge'],
        permissions: { profileCreation: true, photoUpload: true, profileViewing: true, mobileViewing: true, personalChat: true, priorityVisibility: true, advancedSearch: true, shortlist: true, premiumBadge: true, matchingRecommendations: true, horoscopeAccess: true, voiceCall: false, videoCall: false },
      },
    ];
    const insPlan = db.prepare(`
      INSERT INTO subscription_plans
      (id, name, price, original_price, discount_label, validity_label, validity_days, validity_unit, description, most_popular, active, limits_json, benefits_json, permissions_json, duration_prices_json)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        name = excluded.name,
        price = excluded.price,
        original_price = excluded.original_price,
        discount_label = excluded.discount_label,
        validity_label = excluded.validity_label,
        validity_days = excluded.validity_days,
        validity_unit = excluded.validity_unit,
        description = excluded.description,
        most_popular = excluded.most_popular,
        active = 1,
        limits_json = excluded.limits_json,
        benefits_json = excluded.benefits_json,
        permissions_json = excluded.permissions_json,
        duration_prices_json = excluded.duration_prices_json
    `);
    for (const p of defaultPlans) {
      insPlan.run(
        p.id,
        p.name,
        p.price,
        p.original_price,
        p.discount_label,
        p.validity_label,
        p.validity_days,
        p.validity_unit,
        p.description,
        p.most_popular,
        JSON.stringify(p.limits),
        JSON.stringify(p.benefits),
        JSON.stringify(p.permissions),
        JSON.stringify(p.duration_prices)
      );
    }
  }

  db.prepare('INSERT OR IGNORE INTO gold_coin_campaign (id) VALUES (1)').run();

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

  // 5. Seed Religions & Castes dynamically if empty
  const relCount = db.prepare('SELECT COUNT(*) as c FROM religions').get().c;
  if (relCount === 0) {
    const religionMap = [
      { id: 'rel-hindu', name: 'Hindu', order: 1, castes: ['Iyer', 'Iyengar', 'Reddy', 'Kamma', 'Kapu', 'Brahmin', 'Nair', 'Maratha', 'Rajput', 'Agarwal', 'Yadava', 'Vishwakarma', 'Kshatriya', 'Mudaliar', 'Vellalar', 'Caste No Bar'] },
      { id: 'rel-muslim-sunni', name: 'Muslim - Sunni', order: 2, castes: ['Muslim - Sheikh', 'Muslim - Syed', 'Muslim - Pathan', 'Muslim - Ansari', 'Muslim - Qureshi', 'Muslim - Mughal', 'Caste No Bar'] },
      { id: 'rel-muslim-shia', name: 'Muslim - Shia', order: 3, castes: ['Muslim - Syed', 'Muslim - Sheikh', 'Muslim - Khoja', 'Muslim - Bohra', 'Caste No Bar'] },
      { id: 'rel-christian', name: 'Christian', order: 4, castes: ['Roman Catholic', 'Protestant', 'Syrian Christian', 'CSI', 'Pentecostal', 'Caste No Bar'] },
      { id: 'rel-sikh', name: 'Sikh', order: 5, castes: ['Jat Sikh', 'Khatri', 'Arora', 'Ramgarhia', 'Gursikh', 'Caste No Bar'] },
      { id: 'rel-jain', name: 'Jain', order: 6, castes: ['Digambar', 'Shwetambar', 'Oswal', 'Agarwal', 'Caste No Bar'] },
      { id: 'rel-buddhist', name: 'Buddhist', order: 7, castes: ['Mahar', 'Neo-Buddhist', 'Caste No Bar'] },
      { id: 'rel-parsi', name: 'Parsi', order: 8, castes: ['Irani', 'Parsi', 'Caste No Bar'] },
      { id: 'rel-other', name: 'Other', order: 9, castes: ['General', 'Caste No Bar'] },
    ];
    const insRel = db.prepare('INSERT INTO religions (id, name, active, sort_order) VALUES (?, ?, 1, ?)');
    const insCaste = db.prepare('INSERT INTO castes (id, religion_id, name, active) VALUES (?, ?, ?, 1)');
    for (const r of religionMap) {
      insRel.run(r.id, r.name, r.order);
      for (const c of r.castes) {
        const cid = `${r.id}-${c.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
        insCaste.run(cid, r.id, c);
      }
    }
  }
}
