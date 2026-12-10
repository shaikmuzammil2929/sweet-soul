import React, { useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Camera,
  Check,
  ChevronRight,
  Crown,
  Edit3,
  Eye,
  EyeOff,
  HelpCircle,
  Lock,
  LogOut,
  MapPin,
  Users,
  Wallet,
} from 'lucide-react';
import { BrandHeader } from '../components/BrandHeader';
import { CircularProgress } from '../components/CircularProgress';
import { useApp } from '../context/AppContext';
import { PHOTOS } from '../data/mockData';

export const MyProfileScreen: React.FC = () => {
  const {
    onboarding,
    profileCompleteness,
    currentPlan,
    plans,
    navigate,
    logoutUser,
    payments,
    showToast,
  } = useApp();

  const [photoPrivacy, setPhotoPrivacy] = useState<'all' | 'subscribers' | 'request'>('subscribers');
  const [profileHidden, setProfileHidden] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);

  const activePlan = plans.find((p) => p.id === currentPlan) || plans[0];

  return (
    <div className="flex flex-col min-h-[100dvh] sm:min-h-[780px] bg-sweet-canvas">
      <BrandHeader leftAction="back" />

      <main className="flex-1 px-4 pb-24 space-y-3.5 overflow-y-auto">
        {/* Glassy Profile Header Card (image copy 42.png) */}
        <div className="bg-white/90 backdrop-blur-md rounded-[24px] p-4 shadow-[0_6px_22px_rgba(12,31,87,0.06)] border border-white flex items-center gap-3">
          <div className="relative w-16 h-16 shrink-0">
            <img
              src={PHOTOS.anjali}
              alt="Profile"
              className="w-full h-full rounded-full object-cover border-2 border-[#ec0075]"
            />
            <span className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-sweet-btn text-white flex items-center justify-center ring-2 ring-white shadow">
              <Camera className="w-3 h-3" />
            </span>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1">
              <h1 className="text-[17px] font-extrabold text-[#0c1f57] truncate">
                {onboarding.fullName || 'Arjun Karthik'}
              </h1>
              <BadgeCheck className="w-4 h-4 text-white fill-emerald-500 shrink-0" />
            </div>
            <p className="text-[11px] font-semibold text-[#0c1f57]/65 flex items-center gap-1 truncate mt-0.5">
              <MapPin className="w-3 h-3 text-[#ec0075] shrink-0" />
              SS1245689 • {onboarding.city}, {onboarding.state}
            </p>
            <div className="flex items-center gap-2 mt-1.5 flex-wrap">
              <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-pink-50 text-[#ec0075] border border-pink-200">
                {activePlan.name} PLAN
              </span>
              <button
                onClick={() => setPreviewMode(!previewMode)}
                className="text-[11px] font-bold text-[#0a4bb5] hover:underline flex items-center gap-1"
              >
                <Eye className="w-3 h-3" />
                {previewMode ? 'Exit Preview' : 'Preview Public'}
              </button>
            </div>
          </div>

          <CircularProgress
            percent={profileCompleteness}
            size={62}
            strokeWidth={5}
            label={`${profileCompleteness}%`}
            subLabel="Complete"
          />
        </div>

        {previewMode ? (
          <div className="bg-white rounded-2xl p-4 border border-pink-200 space-y-2">
            <p className="text-xs font-bold text-[#ec0075] uppercase">Public Profile Preview</p>
            <p className="text-sm font-extrabold text-[#0c1f57]">{onboarding.fullName} • {onboarding.height}</p>
            <p className="text-xs text-[#0c1f57]/75">{onboarding.qualification} • {onboarding.occupation} ({onboarding.annualIncome})</p>
            <p className="text-xs text-[#0c1f57]/80 pt-1">{onboarding.aboutMe}</p>
          </div>
        ) : (
          <>
            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => navigate('onboarding')}
                className="bg-white/95 rounded-2xl p-3 shadow-sm border border-white flex items-center justify-between gap-2 text-left"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-pink-50 text-[#ec0075] flex items-center justify-center shrink-0">
                    <Edit3 className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-extrabold text-[#0c1f57]">Edit Biodata</div>
                    <div className="text-[10px] text-[#0c1f57]/60">Update 5-step profile</div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#ec0075]" />
              </button>

              <button
                onClick={() => navigate('subscriptions')}
                className="bg-white/95 rounded-2xl p-3 shadow-sm border border-white flex items-center justify-between gap-2 text-left"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center shrink-0">
                    <Crown className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-extrabold text-[#0c1f57]">Subscription</div>
                    <div className="text-[10px] text-[#0c1f57]/60">Upgrade / Renew</div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-amber-500" />
              </button>
            </div>

            {/* Photo Privacy Controls */}
            <div className="bg-white/95 rounded-2xl p-4 shadow-sm border border-white space-y-2.5">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#ec0075]" />
                <h2 className="text-sm font-extrabold text-[#0c1f57]">Photo Privacy Controls</h2>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'all', label: 'Visible to All', icon: Users },
                    { id: 'subscribers', label: 'Subscribers Only', icon: Crown },
                    { id: 'request', label: 'On Request', icon: EyeOff },
                  ] as const
                ).map((opt) => {
                  const Icon = opt.icon;
                  const active = photoPrivacy === opt.id;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => {
                        setPhotoPrivacy(opt.id);
                        showToast(`Photo privacy set to: ${opt.label}`);
                      }}
                      className={`relative py-2.5 px-2 rounded-2xl text-[11px] font-bold border flex flex-col items-center justify-center gap-1 transition ${
                        active
                          ? 'bg-sweet-btn text-white border-transparent shadow-md'
                          : 'bg-slate-50 text-[#0c1f57]/80 border-slate-200'
                      }`}
                    >
                      {active && (
                        <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-white text-[#ec0075] shadow flex items-center justify-center">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </span>
                      )}
                      <Icon className={`w-4 h-4 ${active && opt.id === 'subscribers' ? 'text-amber-300 fill-amber-300' : ''}`} />
                      <span className="leading-tight text-center">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Gradient Profile Activity Banner */}
            <div className="bg-gradient-to-r from-[#5b21b6] via-[#7c3aed] to-[#ec0075] rounded-2xl p-4 text-white shadow-md flex items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-1.5 text-sm font-extrabold">
                  <BarChart3 className="w-4 h-4 text-pink-200" />
                  <span>Profile Activity</span>
                </div>
                <p className="text-[11px] text-white/85 mt-0.5">
                  18 members viewed your profile • 6 shortlisted you
                </p>
              </div>
              <button
                onClick={() => navigate('matches')}
                className="bg-white text-[#0c1f57] text-xs font-extrabold px-3.5 py-1.5 rounded-full shadow flex items-center gap-1 shrink-0"
              >
                <span>View</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            {/* Payment History */}
            <div className="bg-white/95 rounded-2xl p-4 shadow-sm border border-white space-y-2.5">
              <div className="flex items-center gap-2">
                <Wallet className="w-4 h-4 text-[#ec0075]" />
                <h2 className="text-sm font-extrabold text-[#0c1f57]">Payment History</h2>
              </div>
              {payments.slice(0, 2).map((pay) => (
                <div
                  key={pay.id}
                  className="flex items-center justify-between text-xs py-1.5 border-b last:border-0 border-slate-100"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-amber-50 text-amber-500 flex items-center justify-center">
                      <Crown className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="font-extrabold text-[#0c1f57] uppercase">{pay.plan} PLAN</span>
                      <span className="block text-[10px] text-slate-500">{pay.transactionId} • {pay.date}</span>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-extrabold">
                    ₹{pay.amount}
                  </span>
                </div>
              ))}
            </div>

            {/* Account Settings */}
            <div className="bg-white/95 rounded-2xl p-3 shadow-sm border border-white divide-y divide-slate-100">
              <button
                onClick={() => {
                  setProfileHidden(!profileHidden);
                  showToast(profileHidden ? 'Profile is now visible' : 'Profile hidden from search');
                }}
                className="w-full py-2.5 px-2 flex items-center justify-between text-xs font-bold text-[#0c1f57]"
              >
                <span className="flex items-center gap-2.5">
                  <EyeOff className="w-4 h-4 text-slate-500" />
                  {profileHidden ? 'Unhide My Profile' : 'Hide My Profile Temporarily'}
                </span>
                <span className="text-[#ec0075]">{profileHidden ? 'Hidden' : 'Visible'}</span>
              </button>

              <button
                onClick={() => navigate('support')}
                className="w-full py-2.5 px-2 flex items-center justify-between text-xs font-bold text-[#0c1f57]"
              >
                <span className="flex items-center gap-2.5">
                  <HelpCircle className="w-4 h-4 text-[#0a4bb5]" />
                  Help &amp; Support / FAQs
                </span>
              </button>

              <button
                onClick={logoutUser}
                className="w-full py-2.5 px-2 flex items-center gap-2.5 text-xs font-bold text-rose-600"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
};
