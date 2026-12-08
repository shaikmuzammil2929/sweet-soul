import React, { useState } from 'react';
import {
  BadgeCheck,
  Crown,
  Edit3,
  Eye,
  EyeOff,
  HelpCircle,
  Lock,
  LogOut,
  Shield,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { BrandHeader } from '../components/BrandHeader';
import { BottomNav } from '../components/BottomNav';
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

      <main className="flex-1 px-4 pb-4 space-y-3.5 overflow-y-auto">
        {/* Profile Header Card */}
        <div className="bg-white rounded-[24px] p-4 shadow-sm border border-pink-100 flex items-center gap-3.5">
          <img
            src={PHOTOS.anjali}
            alt="Anjali"
            className="w-16 h-16 rounded-full object-cover border-2 border-[#ec0075]"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <h1 className="text-lg font-extrabold text-[#0c1f57] truncate">
                {onboarding.fullName || 'Anjali'}
              </h1>
              <BadgeCheck className="w-4 h-4 text-white fill-emerald-500 shrink-0" />
            </div>
            <p className="text-xs font-semibold text-[#0c1f57]/65">
              SS1245689 • {onboarding.city}, {onboarding.state}
            </p>
            <div className="flex items-center gap-2 mt-1.5">
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-pink-50 text-[#ec0075] border border-pink-200">
                {activePlan.name} Plan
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
          <CircularProgress percent={profileCompleteness} size={56} strokeWidth={5} />
        </div>

        {previewMode ? (
          <div className="bg-white rounded-2xl p-4 border border-pink-200 space-y-2">
            <p className="text-xs font-bold text-[#ec0075] uppercase">Public Profile Preview</p>
            <p className="text-sm font-extrabold text-[#0c1f57]">
              {onboarding.fullName} • {onboarding.height}
            </p>
            <p className="text-xs text-[#0c1f57]/75">
              {onboarding.qualification} • {onboarding.occupation} ({onboarding.annualIncome})
            </p>
            <p className="text-xs text-[#0c1f57]/75">
              {onboarding.religion} • {onboarding.caste} • {onboarding.motherTongue}
            </p>
            <p className="text-xs text-[#0c1f57]/80 pt-1">{onboarding.aboutMe}</p>
          </div>
        ) : (
          <>
            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => navigate('onboarding')}
                className="bg-white rounded-2xl p-3 shadow-sm border border-pink-100 flex items-center gap-2.5 text-left"
              >
                <div className="w-9 h-9 rounded-xl bg-pink-50 text-[#ec0075] flex items-center justify-center">
                  <Edit3 className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-extrabold text-[#0c1f57]">Edit Biodata</div>
                  <div className="text-[10px] text-[#0c1f57]/60">Update 5-step profile</div>
                </div>
              </button>

              <button
                onClick={() => navigate('subscriptions')}
                className="bg-white rounded-2xl p-3 shadow-sm border border-pink-100 flex items-center gap-2.5 text-left"
              >
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center">
                  <Crown className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-extrabold text-[#0c1f57]">Subscription</div>
                  <div className="text-[10px] text-[#0c1f57]/60">Upgrade / Renew</div>
                </div>
              </button>
            </div>

            {/* Photo Privacy Controls (SOW 3.4) */}
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-pink-100 space-y-2.5">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#ec0075]" />
                <h2 className="text-sm font-extrabold text-[#0c1f57]">Photo Privacy Controls</h2>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'all', label: 'Visible to All' },
                    { id: 'subscribers', label: 'Subscribers Only' },
                    { id: 'request', label: 'On Request' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => {
                      setPhotoPrivacy(opt.id);
                      showToast(`Photo privacy set to: ${opt.label}`);
                    }}
                    className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition ${
                      photoPrivacy === opt.id
                        ? 'bg-sweet-btn text-white border-transparent shadow-xs'
                        : 'bg-slate-50 text-[#0c1f57]/75 border-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Who Viewed / Shortlisted Summary */}
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-pink-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <UserCheck className="w-5 h-5 text-[#0a4bb5]" />
                <div>
                  <p className="text-xs font-extrabold text-[#0c1f57]">Profile Activity</p>
                  <p className="text-[11px] text-[#0c1f57]/65">
                    18 members viewed your profile • 6 shortlisted you
                  </p>
                </div>
              </div>
              <button
                onClick={() => navigate('matches')}
                className="text-xs font-bold text-[#ec0075]"
              >
                View
              </button>
            </div>

            {/* Payment History */}
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-pink-100 space-y-2">
              <h2 className="text-sm font-extrabold text-[#0c1f57]">Payment History</h2>
              {payments.slice(0, 2).map((pay) => (
                <div
                  key={pay.id}
                  className="flex items-center justify-between text-xs py-1.5 border-b last:border-0 border-slate-100"
                >
                  <div>
                    <span className="font-bold text-[#0c1f57] uppercase">{pay.plan} Plan</span>
                    <span className="block text-[10px] text-slate-500">
                      {pay.transactionId} • {pay.date}
                    </span>
                  </div>
                  <span className="font-extrabold text-emerald-600">₹{pay.amount}</span>
                </div>
              ))}
            </div>

            {/* Account Settings */}
            <div className="bg-white rounded-2xl p-3 shadow-sm border border-pink-100 divide-y divide-slate-100">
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
                  Help & Support / FAQs
                </span>
              </button>

              <button
                onClick={() => navigate('admin')}
                className="w-full py-2.5 px-2 flex items-center justify-between text-xs font-bold text-[#0a4bb5]"
              >
                <span className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4" />
                  Open Admin Panel (Web)
                </span>
                <span className="text-[10px] bg-blue-50 px-2 py-0.5 rounded-full">Admin</span>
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

      <BottomNav />
    </div>
  );
};
