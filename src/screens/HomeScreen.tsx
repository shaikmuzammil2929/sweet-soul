import React from 'react';
import {
  ArrowRight,
  BadgeCheck,
  Bell,
  Bookmark,
  Briefcase,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Crown,
  Edit3,
  Eye,
  Filter,
  Heart,
  MapPin,
  Menu,
  Search,
  Sparkles,
  Star,
  UserPlus,
  Users,
} from 'lucide-react';
import { CircularProgress } from '../components/CircularProgress';
import { useApp } from '../context/AppContext';
import { PHOTOS } from '../data/mockData';

export const HomeScreen: React.FC = () => {
  const {
    navigate,
    profiles,
    shortlistedIds,
    toggleShortlist,
    profileCompleteness,
    matchesViewed,
    contactViewsUsed,
    interests,
    currentPlan,
    plans,
    blockedIds,
    sections,
    setDrawerOpen,
    notifications,
    platformSettings,
    setShowSwipeModal,
    currentUser,
    recentDbProfiles,
    onboarding,
  } = useApp();

  const homeSec = sections.home_dashboard?.fields || {};
  const bannerSec = sections.home_upgrade_banner;
  const bannerFields = bannerSec?.fields || {};
  const showBanner = bannerSec ? bannerSec.enabled : true;

  const activePlanObj = plans.find((p) => p.id === currentPlan) || plans[0];

  // Religion & Caste Matching Algorithm
  const userReligion = currentUser?.profile?.religion || onboarding.religion;
  const userCaste = currentUser?.profile?.caste || onboarding.caste;
  const willingAnyCaste = currentUser?.profile?.willingAnyCaste ?? onboarding.willingAnyCaste ?? false;

  const filterByReligionAndCaste = (list: typeof profiles, strictReligion = false) =>
    list.filter((p) => {
      if (blockedIds.includes(p.id) || p.status === 'Blocked') return false;
      if (currentUser && p.id === currentUser.id) return false;
      if (strictReligion && userReligion && p.religion && p.religion.toLowerCase() !== userReligion.toLowerCase()) {
        return false;
      }
      if (!willingAnyCaste && userCaste && !userCaste.toLowerCase().includes('caste no bar')) {
        if (p.caste && p.caste.toLowerCase() !== userCaste.toLowerCase() && !p.caste.toLowerCase().includes('caste no bar')) {
          return false;
        }
      }
      return true;
    });

  const recommended = filterByReligionAndCaste(profiles).slice(0, 6);
  const recentProfiles = (recentDbProfiles.length > 0
    ? filterByReligionAndCaste(recentDbProfiles, true)
    : filterByReligionAndCaste(profiles)
  ).slice(0, 8);

  const contactQuotaTotal = currentPlan === 'free' ? 10 : activePlanObj.limits.contactViews;
  const contactViewsLeft = Math.max(0, contactQuotaTotal - contactViewsUsed);
  const unreadCount = notifications.filter((n) => !n.read).length;
  const sentInterestsCount = interests.filter((i) => i.direction === 'sent').length + 10;

  return (
    <div className="flex flex-col min-h-[100dvh] sm:min-h-[780px] bg-gradient-to-b from-[#f3eefc] via-[#fdf4fa] to-[#fae7f5]">
      {/* Merged Glassy Top Gradient Hero Header (image copy 39.png) */}
      <div className="relative bg-sweet-header pt-3 pb-12 px-4 text-white overflow-hidden shrink-0">
        <div className="flex items-center justify-between relative z-10">
          <button
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            className="p-2 -ml-2 rounded-full hover:bg-white/15 active:scale-95 transition"
          >
            <Menu className="w-6 h-6 text-white" />
          </button>

          <button
            onClick={() => navigate('home')}
            className="bg-white/95 backdrop-blur-md px-3.5 py-1 rounded-full shadow-md border border-white/70"
          >
            <img
              src={platformSettings.logo_url || '/assets/logo.png'}
              alt={platformSettings.platform_name}
              className="h-8 w-auto object-contain"
            />
          </button>

          <button
            onClick={() => navigate('notifications')}
            aria-label="Notifications"
            className="relative p-2 -mr-2 rounded-full hover:bg-white/15 active:scale-95 transition"
          >
            <Bell className="w-6 h-6 text-white" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#ff1b8d] text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-[#6d28d9]">
                {unreadCount}
              </span>
            )}
          </button>
        </div>

        {/* Greeting Row inside Gradient */}
        <div className="relative z-10 flex items-center justify-between gap-2 mt-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => navigate('my-profile')}
              className="relative w-14 h-14 rounded-full p-0.5 bg-white/80 shadow-lg shrink-0"
            >
              <img
                src={currentUser?.avatarUrl || PHOTOS.anjali}
                alt={currentUser?.fullName || 'Member'}
                className="w-full h-full rounded-full object-cover"
              />
              <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-500 ring-2 ring-white" />
            </button>
            <div className="min-w-0">
              <h1 className="text-[19px] font-extrabold text-white leading-tight truncate">
                {homeSec.greetingPrefix || 'Hello,'} {currentUser?.fullName || 'Member'} 👋
              </h1>
              <div className="flex items-center gap-1.5 mt-0.5 text-[11px] font-semibold text-white/90">
                <span>Member ID: {currentUser?.memberId || 'SSM000001'} •</span>
                <span className="px-2 py-0.5 rounded-md bg-[#ec0075] text-white text-[10px] font-extrabold uppercase">
                  {activePlanObj.name}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => navigate('onboarding')}
            className="px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/35 text-white text-[11px] font-bold flex items-center gap-1 shrink-0 hover:bg-white/30 transition"
          >
            <Edit3 className="w-3 h-3" />
            <span>Edit Profile</span>
          </button>
        </div>

        {/* Bottom curved edge */}
        <svg viewBox="0 0 400 28" preserveAspectRatio="none" className="absolute bottom-0 left-0 w-full h-6 pointer-events-none">
          <path d="M0,16 C120,30 260,2 400,18 L400,28 L0,28 Z" fill="#f7effa" />
        </svg>
      </div>

      <main className="flex-1 px-4 lg:px-8 -mt-5 pb-24 space-y-4 relative z-10 overflow-y-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-7 flex flex-col gap-3.5 justify-between">
            {/* Glassy Profile Completeness Card */}
            <button
              onClick={() => navigate('my-profile')}
              className="w-full bg-white/85 backdrop-blur-md rounded-[22px] p-3.5 shadow-[0_8px_24px_rgba(12,31,87,0.08)] border border-white flex items-center gap-3 text-left active:scale-[0.99] transition"
            >
              <CircularProgress percent={profileCompleteness} size={64} strokeWidth={6} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <h2 className="text-[15px] font-extrabold text-[#0c1f57]">
                    {homeSec.completenessTitle || 'Profile Completeness'}
                  </h2>
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 fill-emerald-500/15 shrink-0" />
                </div>
                <p className="text-[11px] text-[#0c1f57]/70 font-medium mt-0.5 leading-snug">
                  {homeSec.completenessSubtitle || 'Your profile is complete! Get better matches and more responses.'}
                </p>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                <ClipboardCheck className="w-6 h-6" />
              </div>
            </button>

            {/* 3 Glassy Stat Pills */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="bg-white/80 backdrop-blur-md rounded-2xl p-2.5 shadow-sm border border-white flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-pink-100 text-[#ec0075] flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-[#0c1f57] leading-tight">{matchesViewed} / 50</div>
                  <div className="text-[10px] font-semibold text-[#0c1f57]/65 truncate">Matches Viewed</div>
                </div>
              </div>

              <div className="bg-white/80 backdrop-blur-md rounded-2xl p-2.5 shadow-sm border border-white flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-blue-100 text-[#0a4bb5] flex items-center justify-center shrink-0">
                  <Eye className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-[#0c1f57] leading-tight">{contactViewsLeft} / {contactQuotaTotal}</div>
                  <div className="text-[10px] font-semibold text-[#0c1f57]/65 truncate">Contact Views</div>
                </div>
              </div>

              <div className="bg-white/80 backdrop-blur-md rounded-2xl p-2.5 shadow-sm border border-white flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center shrink-0">
                  <Heart className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-[#0c1f57] leading-tight">{sentInterestsCount}</div>
                  <div className="text-[10px] font-semibold text-[#0c1f57]/65 truncate">Interests Sent</div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-3.5 justify-between">
            {/* Upgrade to Gold Banner */}
            {showBanner && (
              <div className="relative bg-sweet-upgrade rounded-[22px] p-4 text-white shadow-lg shadow-indigo-900/20 overflow-hidden flex-1 flex flex-col justify-center">
                <div className="relative z-10 max-w-[68%]">
                  <div className="flex items-center gap-1.5">
                    <Crown className="w-5 h-5 text-amber-300 fill-amber-300" />
                    <h3 className="text-[17px] font-extrabold tracking-tight">
                      {currentPlan === 'gold' || currentPlan === 'platinum'
                        ? `${activePlanObj.name} Member Active`
                        : bannerFields.heading || 'Upgrade to Gold'}
                    </h3>
                  </div>
                  <p className="text-xs text-white/85 mt-1 leading-relaxed">
                    {bannerFields.description || 'Unlock full access to more matches, chat, and exclusive benefits.'}
                  </p>
                  <button
                    onClick={() => navigate('subscriptions')}
                    className="mt-3 bg-gradient-to-r from-amber-300 to-amber-400 text-[#0c1f57] text-xs font-extrabold px-4 py-2 rounded-full shadow-md inline-flex items-center gap-1.5 active:scale-95 transition"
                  >
                    <span>{currentPlan === 'free' ? bannerFields.ctaText || 'Upgrade Now' : 'Manage Plan'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="absolute right-3 bottom-2 w-24 h-24 flex items-center justify-center pointer-events-none">
                  <div className="absolute inset-0 bg-amber-400/20 blur-xl rounded-full" />
                  <Crown className="w-20 h-20 text-amber-300 fill-amber-400 drop-shadow-[0_6px_12px_rgba(0,0,0,0.35)]" />
                </div>
              </div>
            )}

            {/* 5 Glassy Quick Action Tiles */}
            <div className="grid grid-cols-5 gap-2">
              {[
                { label: 'Advanced Search', icon: Search, color: 'text-[#ec0075]', action: () => navigate('matches') },
                { label: 'Today Swipe', icon: UserPlus, color: 'text-purple-600', action: () => setShowSwipeModal(true) },
                { label: 'My Shortlist', icon: Star, color: 'text-amber-500', action: () => navigate('matches') },
                { label: 'Saved Searches', icon: Bookmark, color: 'text-[#0a4bb5]', action: () => navigate('matches') },
                { label: 'Filters', icon: Filter, color: 'text-[#ec0075]', action: () => navigate('matches') },
              ].map((tile) => {
                const Icon = tile.icon;
                return (
                  <button
                    key={tile.label}
                    onClick={tile.action}
                    className="bg-white/85 backdrop-blur-md rounded-2xl py-2.5 px-1 shadow-xs border border-white flex flex-col items-center justify-center gap-1 active:scale-95 transition hover:border-pink-200"
                  >
                    <Icon className={`w-5 h-5 ${tile.color}`} />
                    <span className="text-[10px] font-bold text-[#0c1f57] leading-tight text-center">
                      {tile.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Recommended Matches for You */}
        <div className="pt-1">
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-[15px] font-extrabold text-[#0c1f57] flex items-center gap-1.5">
              <Heart className="w-4 h-4 text-[#ec0075]" />
              <span>{homeSec.recommendedTitle || 'Recommended Matches for You'}</span>
            </h2>
            <button
              onClick={() => navigate('matches')}
              className="text-xs font-bold text-[#ec0075] inline-flex items-center gap-0.5 hover:underline"
            >
              <span>{homeSec.viewAllText || 'View All'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
            {recommended.map((member, idx) => {
              const isFav = shortlistedIds.includes(member.id);
              return (
                <div
                  key={member.id}
                  onClick={() => navigate('profile-detail', { profileId: member.id })}
                  className="w-[146px] shrink-0 bg-white/90 backdrop-blur-md rounded-2xl p-2 shadow-sm border border-white cursor-pointer active:scale-[0.98] transition flex flex-col justify-between"
                >
                  <div>
                    <div className="relative h-28 rounded-xl overflow-hidden">
                      <img src={member.photos[0] || PHOTOS.anjali} alt={member.name} className="w-full h-full object-cover" />
                      {idx === 0 && (
                        <span className="absolute top-1.5 left-1.5 bg-sweet-btn text-white text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5">
                          <Sparkles className="w-2.5 h-2.5" /> Today&apos;s Match
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleShortlist(member.id);
                        }}
                        aria-label="Favorite profile"
                        className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-white/95 shadow flex items-center justify-center"
                      >
                        <Heart className={`w-3.5 h-3.5 ${isFav ? 'text-[#ec0075] fill-[#ec0075]' : 'text-[#ec0075]'}`} />
                      </button>
                      <span className="absolute bottom-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                    </div>

                    <div className="pt-2">
                      <div className="flex items-center gap-1">
                        <span className="text-[13px] font-extrabold text-[#0c1f57] truncate">{member.name}</span>
                        {member.verified && <BadgeCheck className="w-3.5 h-3.5 text-white fill-emerald-500 shrink-0" />}
                      </div>
                      <div className="text-[10px] text-[#0c1f57]/70 font-medium mt-0.5 space-y-0.5">
                        <div className="flex items-center gap-1 truncate">
                          <Calendar className="w-2.5 h-2.5 shrink-0" /> {member.age} Yrs &nbsp;
                          <MapPin className="w-2.5 h-2.5 shrink-0 text-[#ec0075]" /> {member.city}
                        </div>
                        <div className="flex items-center gap-1 truncate">
                          <Briefcase className="w-2.5 h-2.5 shrink-0" /> {member.profession}
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate('profile-detail', { profileId: member.id });
                    }}
                    className="mt-2 py-1.5 rounded-full bg-sweet-btn text-white text-[10px] font-extrabold text-center flex items-center justify-center gap-1 shadow-xs"
                  >
                    <span>View Profile</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Profiles Section */}
        <div className="pt-2">
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-[15px] font-extrabold text-[#0c1f57] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#ec0075]" />
              <span>Recent Profiles</span>
              {!willingAnyCaste && userCaste && (
                <span className="text-[10px] font-bold bg-pink-50 text-[#ec0075] px-2 py-0.5 rounded-full">
                  {userCaste}
                </span>
              )}
            </h2>
            <button
              onClick={() => navigate('matches')}
              className="text-xs font-bold text-[#ec0075] inline-flex items-center gap-0.5 hover:underline"
            >
              <span>See All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentProfiles.length === 0 ? (
            <div className="bg-white/90 rounded-2xl p-5 text-center border border-pink-100">
              <p className="text-xs font-bold text-[#0c1f57]">
                No matching recent profiles for {userReligion || 'your preference'}{!willingAnyCaste && userCaste ? ` (${userCaste})` : ''}.
              </p>
              <p className="text-[11px] text-[#0c1f57]/60 mt-1">
                Enable &quot;Willing to marry from any caste&quot; in Preferences to see more profiles.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {recentProfiles.map((member) => {
                const isFav = shortlistedIds.includes(member.id);
                return (
                  <div
                    key={`recent-${member.id}`}
                    onClick={() => navigate('profile-detail', { profileId: member.id })}
                    className="bg-white/95 rounded-2xl p-2.5 shadow-sm border border-pink-100/80 flex flex-col justify-between cursor-pointer"
                  >
                    <div>
                      <div className="relative h-28 rounded-xl overflow-hidden">
                        <img src={member.photos[0] || PHOTOS.anjali} alt={member.name} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleShortlist(member.id);
                          }}
                          aria-label="Save to My Shortlist"
                          className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-white/95 shadow flex items-center justify-center"
                        >
                          <Heart className={`w-3.5 h-3.5 ${isFav ? 'text-[#ec0075] fill-[#ec0075]' : 'text-[#ec0075]'}`} />
                        </button>
                      </div>
                      <div className="pt-2 space-y-0.5">
                        <div className="flex items-center gap-1">
                          <span className="text-xs font-extrabold text-[#0c1f57] truncate">{member.name}</span>
                          {member.verified && <BadgeCheck className="w-3.5 h-3.5 text-white fill-emerald-500 shrink-0" />}
                        </div>
                        <p className="text-[10px] font-semibold text-[#0c1f57]/75 truncate">
                          {member.age} Yrs • {member.city}
                        </p>
                        <p className="text-[10px] font-semibold text-[#ec0075] truncate">
                          {member.religion} • {member.caste || 'General'}
                        </p>
                        <p className="text-[10px] font-medium text-[#0c1f57]/70 truncate">
                          {member.education} • {member.profession}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate('profile-detail', { profileId: member.id });
                      }}
                      className="mt-2 w-full py-1.5 rounded-full bg-sweet-btn text-white text-[10px] font-extrabold flex items-center justify-center gap-1 shadow-xs"
                    >
                      <span>View Profile</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
