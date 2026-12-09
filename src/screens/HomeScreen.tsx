import React from 'react';
import { ArrowRight, ChevronRight, Crown, Eye, Heart, MapPin, Users } from 'lucide-react';
import { BrandHeader } from '../components/BrandHeader';
import { BottomNav } from '../components/BottomNav';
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
    currentPlan,
    plans,
    blockedIds,
    sections,
  } = useApp();

  const homeSec = sections.home_dashboard?.fields || {};
  const bannerSec = sections.home_upgrade_banner;
  const bannerFields = bannerSec?.fields || {};
  const showBanner = bannerSec ? bannerSec.enabled : true;

  const activePlanObj = plans.find((p) => p.id === currentPlan) || plans[0];
  const recommended = profiles
    .filter((p) => !blockedIds.includes(p.id) && p.status !== 'Blocked')
    .slice(0, 5);

  const contactQuotaTotal = currentPlan === 'free' ? 10 : activePlanObj.limits.contactViews;
  const contactViewsLeft = Math.max(0, contactQuotaTotal - contactViewsUsed);

  return (
    <div className="flex flex-col min-h-[100dvh] sm:min-h-[780px] bg-sweet-canvas">
      <BrandHeader leftAction="menu" rightAction="notifications" />

      <main className="flex-1 px-4 pb-24 space-y-3.5 overflow-y-auto">
        {/* Greeting Row */}
        <div className="flex items-center gap-3.5 pt-1">
          <button
            onClick={() => navigate('my-profile')}
            className="w-14 h-14 rounded-full p-0.5 bg-gradient-to-tr from-[#ec0075] to-[#0a4bb5] shadow-md shrink-0"
          >
            <img
              src={PHOTOS.anjali}
              alt="Anjali"
              className="w-full h-full rounded-full object-cover border-2 border-white"
            />
          </button>
          <div>
            <h1 className="text-[20px] font-extrabold text-[#0c1f57] leading-tight">
              {homeSec.greetingPrefix || 'Hello,'} Anjali 👋
            </h1>
            <p className="text-xs font-semibold text-[#0c1f57]/65 mt-0.5">
              Member ID: SS1245689 •{' '}
              <span className="text-[#ec0075] font-bold uppercase">{activePlanObj.name}</span>
            </p>
          </div>
        </div>

        {/* Profile Completeness Card */}
        <button
          onClick={() => navigate('my-profile')}
          className="w-full bg-white/95 rounded-[22px] p-3.5 shadow-[0_4px_20px_rgba(12,31,87,0.06)] border border-pink-100/80 flex items-center gap-3.5 text-left active:scale-[0.99] transition"
        >
          <CircularProgress percent={profileCompleteness} size={66} strokeWidth={7} />
          <div className="h-10 w-px bg-slate-200/80" />
          <div className="flex-1 min-w-0">
            <h2 className="text-[15px] font-extrabold text-[#0c1f57]">
              {homeSec.completenessTitle || 'Profile Completeness'}
            </h2>
            <p className="text-xs text-[#0c1f57]/65 font-medium mt-0.5 leading-snug">
              {homeSec.completenessSubtitle || 'Complete your profile to get better matches'}
            </p>
          </div>
          <ChevronRight className="w-5 h-5 text-[#0c1f57]/50 shrink-0" />
        </button>

        {/* Quota Stat Pills */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white/95 rounded-2xl px-3 py-2.5 shadow-sm border border-blue-100/80 flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
              <Users className="w-4 h-4 text-[#0a4bb5]" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-extrabold text-[#0c1f57] leading-tight">
                {matchesViewed} / {activePlanObj.limits.profileViews}
              </div>
              <div className="text-[11px] font-semibold text-[#0c1f57]/65 truncate">
                Matches Viewed
              </div>
            </div>
          </div>

          <div className="bg-white/95 rounded-2xl px-3 py-2.5 shadow-sm border border-emerald-100/80 flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
              <Eye className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-extrabold text-[#0c1f57] leading-tight">
                {contactViewsLeft} / {contactQuotaTotal}
              </div>
              <div className="text-[11px] font-semibold text-[#0c1f57]/65 truncate">
                Contact Views Left
              </div>
            </div>
          </div>
        </div>

        {/* Upgrade to Gold Banner */}
        {showBanner && (
          <div className="relative bg-sweet-upgrade rounded-[22px] p-4 text-white shadow-lg shadow-indigo-900/20 overflow-hidden">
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
                {bannerFields.description ||
                  'Unlock full access, more matches, chat and many more benefits.'}
              </p>
              <button
                onClick={() => navigate('subscriptions')}
                className="mt-3 bg-sweet-btn text-white text-xs font-bold px-4 py-2 rounded-full shadow-md shadow-pink-600/30 inline-flex items-center gap-1.5 active:scale-95 transition"
              >
                <span>
                  {currentPlan === 'free'
                    ? bannerFields.ctaText || 'Upgrade Now'
                    : 'Manage Plan'}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="absolute right-3 bottom-2 w-24 h-24 flex items-center justify-center pointer-events-none">
              <div className="absolute inset-0 bg-amber-400/20 blur-xl rounded-full" />
              <Crown className="w-20 h-20 text-amber-300 fill-amber-400 drop-shadow-[0_6px_12px_rgba(0,0,0,0.35)]" />
            </div>
          </div>
        )}

        {/* Recommended Matches Section */}
        <div className="pt-1">
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-[16px] font-extrabold text-[#0c1f57]">
              {homeSec.recommendedTitle || 'Recommended Matches for You'}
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
            {recommended.map((member) => {
              const isFav = shortlistedIds.includes(member.id);
              return (
                <div
                  key={member.id}
                  onClick={() => navigate('profile-detail', { profileId: member.id })}
                  className="w-[132px] shrink-0 bg-white rounded-2xl p-1.5 shadow-sm border border-pink-100/80 cursor-pointer active:scale-[0.98] transition"
                >
                  <div className="relative h-28 rounded-xl overflow-hidden">
                    <img
                      src={member.photos[0]}
                      alt={member.name}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleShortlist(member.id);
                      }}
                      className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-white/95 shadow flex items-center justify-center"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          isFav ? 'text-[#ec0075] fill-[#ec0075]' : 'text-[#ec0075]'
                        }`}
                      />
                    </button>
                  </div>
                  <div className="px-1 pt-2 pb-1">
                    <div className="text-[13px] font-extrabold text-[#0c1f57] truncate">
                      {member.name}
                    </div>
                    <div className="flex items-center gap-1 text-[11px] font-medium text-[#0c1f57]/70 mt-0.5 truncate">
                      <MapPin className="w-3 h-3 text-[#ec0075] shrink-0" />
                      <span className="truncate">
                        {member.age} Yrs • {member.city}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
};
