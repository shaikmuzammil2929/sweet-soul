import 'dotenv/config';
import { db, initDatabase } from '../db.js';

function resetMatrimonyData() {
  if (process.env.ALLOW_HARD_RESET !== 'true') {
    throw new Error('Reset blocked: set ALLOW_HARD_RESET=true to execute hard data reset.');
  }

  initDatabase();

  const tablesToClear = [
    'user_messages',
    'user_notifications',
    'user_interests',
    'user_shortlists',
    'user_saved_searches',
    'user_viewed_profiles',
    'user_sessions',
    'mobile_number_view_usage',
    'user_subscriptions',
    'profile_reports',
    'otp_verifications',
    'password_reset_tokens',
    'user_profiles',
    'users',
    'members',
  ];

  db.exec('BEGIN TRANSACTION;');
  try {
    for (const tbl of tablesToClear) {
      db.prepare(`DELETE FROM ${tbl}`).run();
    }
    db.exec('COMMIT;');
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }

  const counts = {};
  for (const tbl of tablesToClear) {
    counts[tbl] = db.prepare(`SELECT COUNT(*) as c FROM ${tbl}`).get().c;
  }

  console.log('Hard data reset complete. Verified table counts:', counts);
}

try {
  resetMatrimonyData();
} catch (err) {
  console.error(err.message || err);
  process.exit(1);
}
