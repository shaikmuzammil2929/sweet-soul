import { db } from '../db.js';

export function getUserEffectivePlan(userId) {
  const user = db.prepare('SELECT id, plan, created_at FROM users WHERE id = ?').get(userId);
  let activeSub = db
    .prepare("SELECT * FROM user_subscriptions WHERE user_id = ? AND status = 'active' ORDER BY started_at DESC LIMIT 1")
    .get(userId);

  let expired = false;
  if (activeSub && new Date(activeSub.expires_at) < new Date()) {
    db.prepare("UPDATE user_subscriptions SET status = 'expired' WHERE id = ?").run(activeSub.id);
    db.prepare("UPDATE users SET plan = 'free', updated_at = datetime('now') WHERE id = ?").run(userId);
    activeSub = null;
    expired = true;
  }

  const effectivePlanId = expired ? 'free' : activeSub ? activeSub.plan_id : user?.plan || 'free';
  let planRow = db.prepare('SELECT * FROM subscription_plans WHERE id = ?').get(effectivePlanId);
  if (!planRow) {
    planRow = db.prepare("SELECT * FROM subscription_plans WHERE id = 'free'").get();
  }

  // Enforce 7-day automatic expiry on Free Soul trial
  let freeExpired = false;
  if (effectivePlanId === 'free' && user?.created_at) {
    const trialDays = Math.max(1, Number(planRow?.validity_days || 7));
    const createdMs = new Date(user.created_at.replace(' ', 'T') + (user.created_at.includes('Z') ? '' : 'Z')).getTime();
    if (!Number.isNaN(createdMs) && Date.now() - createdMs > trialDays * 86400000) {
      freeExpired = true;
    }
  }

  const limits = JSON.parse(planRow?.limits_json || '{}');
  const permissions = JSON.parse(planRow?.permissions_json || '{}');
  const viewedCount = db.prepare('SELECT COUNT(*) as c FROM user_viewed_profiles WHERE user_id = ?').get(userId)?.c || 0;
  const profileViewLimit = Number(limits.profileViews || (effectivePlanId === 'free' ? 10 : 500));

  return {
    planId: planRow?.id || 'free',
    planName: planRow?.name || 'Free Soul',
    expired: expired || freeExpired,
    freeExpired,
    subscription: activeSub || null,
    limits,
    permissions,
    profileViewsUsed: viewedCount,
    profileViewLimit,
  };
}

export function hasAccess(userId, permissionKey) {
  const eff = getUserEffectivePlan(userId);
  if (permissionKey === 'voiceCall' || permissionKey === 'videoCall') {
    return false;
  }
  if (permissionKey === 'personalChat' || permissionKey === 'chatAccess') {
    return Boolean(eff.permissions.personalChat ?? eff.limits.chatAccess);
  }
  if (permissionKey === 'mobileViewing') {
    return Boolean(eff.permissions.mobileViewing ?? Number(eff.limits.contactViews || 0) > 0);
  }
  if (eff.permissions && permissionKey in eff.permissions) {
    return Boolean(eff.permissions[permissionKey]);
  }
  return Boolean(eff.limits[permissionKey]);
}

export function getMobileViewQuota(userId) {
  const eff = getUserEffectivePlan(userId);
  const limit = eff.permissions.mobileViewing === false ? 0 : Number(eff.limits.contactViews || 0);
  const subId = eff.subscription?.id || '';
  const usedRows = subId
    ? db
        .prepare('SELECT target_profile_id FROM mobile_number_view_usage WHERE user_id = ? AND (subscription_id = ? OR subscription_id = \'\')')
        .all(userId, subId)
    : db.prepare('SELECT target_profile_id FROM mobile_number_view_usage WHERE user_id = ?').all(userId);

  const viewedIds = usedRows.map((r) => r.target_profile_id);
  return {
    allowed: limit > 0,
    limit,
    used: viewedIds.length,
    remaining: Math.max(0, limit - viewedIds.length),
    viewedIds,
    subscriptionId: subId,
    planId: eff.planId,
  };
}
