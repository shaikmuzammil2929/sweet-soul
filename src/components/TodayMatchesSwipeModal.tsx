import React, { useRef, useState } from 'react';
import {
  BadgeCheck,
  Calendar,
  GraduationCap,
  Heart,
  MapPin,
  Star,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const TodayMatchesSwipeModal: React.FC = () => {
  const {
    showSwipeModal,
    setShowSwipeModal,
    profiles,
    blockedIds,
    currentUser,
    onboarding,
    sendInterest,
    navigate,
    showToast,
  } = useApp();
  const [idx, setIdx] = useState(0);
  const [dragX, setDragX] = useState(0);
  const startXRef = useRef<number | null>(null);

  if (!showSwipeModal) return null;

  const userCaste = currentUser?.profile?.caste || onboarding.caste;
  const willingAnyCaste = currentUser?.profile?.willingAnyCaste ?? onboarding.willingAnyCaste ?? false;
  const eligible = profiles.filter((p) => {
    if (blockedIds.includes(p.id) || p.status === 'Blocked') return false;
    if (currentUser && p.id === currentUser.id) return false;
    if (!willingAnyCaste && userCaste && !userCaste.toLowerCase().includes('caste no bar')) {
      if (p.caste && p.caste.toLowerCase() !== userCaste.toLowerCase() && !p.caste.toLowerCase().includes('caste no bar')) {
        return false;
      }
    }
    return true;
  });

  const deck = (eligible.length > 0 ? eligible : profiles).slice(0, 6);
  const current = deck[idx % deck.length];

  const handleNext = (liked: boolean) => {
    if (liked) {
      sendInterest(current.id);
    } else {
      showToast(`Skipped ${current.name}`);
    }
    setDragX(0);
    if (idx + 1 >= deck.length) {
      setShowSwipeModal(false);
      setIdx(0);
    } else {
      setIdx((i) => i + 1);
    }
  };

  const onPointerDown = (e: React.PointerEvent) => {
    startXRef.current = e.clientX;
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (startXRef.current === null) return;
    setDragX(e.clientX - startXRef.current);
  };
  const onPointerUp = () => {
    if (startXRef.current === null) return;
    if (dragX > 85) handleNext(true);
    else if (dragX < -85) handleNext(false);
    else setDragX(0);
    startXRef.current = null;
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0c1f57]/45 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-[355px] rounded-[32px] bg-gradient-to-b from-white via-[#fdf5fb] to-[#fce6f4] p-5 shadow-2xl border border-white/80 overflow-hidden">
        {/* Top pink wave decoration */}
        <div className="absolute top-0 left-0 right-0 h-14 bg-gradient-to-r from-pink-200/40 via-purple-100/30 to-pink-300/40 rounded-b-[50%] pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={() => setShowSwipeModal(false)}
          aria-label="Close"
          className="absolute top-3.5 right-3.5 z-20 w-8 h-8 rounded-full bg-pink-50 text-[#0c1f57] flex items-center justify-center shadow-xs hover:bg-pink-100"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="relative z-10 text-center pt-1">
          <div className="flex items-center justify-center gap-1.5 text-xs text-[#0c1f57]/60">
            <span>&gt;</span>
            <Heart className="w-6 h-6 text-[#ec0075] fill-[#ec0075]" />
            <span>&lt;</span>
          </div>
          <h2 className="text-[20px] font-extrabold text-[#0c1f57] leading-tight mt-1">
            Today&apos;s Matches
          </h2>
          <p className="text-sm font-extrabold text-[#ec0075]">Recommended for You</p>
          <p className="text-[11px] font-semibold text-[#0c1f57]/70 mt-1">
            Swipe Right to Show Interest &nbsp;|&nbsp; Swipe Left to Skip
          </p>
        </div>

        {/* Stacked Swipeable Card */}
        <div className="relative mt-4 mb-4 flex justify-center">
          {/* Decorative stacked cards behind */}
          <div className="absolute inset-x-2 top-2 bottom-2 rounded-3xl bg-blue-100/70 -rotate-3 border border-white/80" />
          <div className="absolute inset-x-2 top-2 bottom-2 rounded-3xl bg-pink-100/70 rotate-3 border border-white/80" />

          <div
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerLeave={onPointerUp}
            style={{
              transform: `translateX(${dragX}px) rotate(${dragX * 0.05}deg)`,
              transition: startXRef.current ? 'none' : 'transform 0.25s ease',
            }}
            className="relative z-10 w-full bg-white rounded-[24px] p-2.5 shadow-xl border border-pink-100 cursor-grab active:cursor-grabbing touch-pan-y select-none"
          >
            <div className="relative h-56 rounded-2xl overflow-hidden">
              <img
                src={current.photos[0]}
                alt={current.name}
                className="w-full h-full object-cover pointer-events-none"
              />
              <span className="absolute top-2.5 left-2.5 bg-sweet-btn text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow flex items-center gap-1">
                <Star className="w-3 h-3 fill-white" /> Today&apos;s Match
              </span>
              <span className="absolute bottom-2.5 left-2.5 bg-white/95 backdrop-blur-sm text-[#0c1f57] text-[11px] font-extrabold px-2.5 py-1 rounded-full shadow flex items-center gap-1">
                <Heart className="w-3 h-3 text-[#ec0075] fill-[#ec0075]" /> {current.matchPercent}% Match
              </span>

              {dragX > 40 && (
                <div className="absolute inset-0 bg-emerald-500/20 flex items-center justify-center">
                  <span className="border-2 border-emerald-500 text-emerald-700 bg-white/90 font-extrabold px-4 py-1 rounded-xl text-sm -rotate-12">
                    INTEREST ♥
                  </span>
                </div>
              )}
              {dragX < -40 && (
                <div className="absolute inset-0 bg-rose-500/20 flex items-center justify-center">
                  <span className="border-2 border-rose-500 text-rose-600 bg-white/90 font-extrabold px-4 py-1 rounded-xl text-sm rotate-12">
                    SKIP ✕
                  </span>
                </div>
              )}
            </div>

            <div className="pt-2.5 px-1 pb-1">
              <div className="flex items-center gap-1.5">
                <h3 className="text-[18px] font-extrabold text-[#0c1f57]">{current.name}</h3>
                {current.verified && (
                  <BadgeCheck className="w-4 h-4 text-white fill-emerald-500" />
                )}
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold text-[#0c1f57]/75 mt-1">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#0a4bb5]" /> {current.age} Yrs
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#ec0075]" /> {current.city}
                </span>
                <span className="inline-flex items-center gap-1">
                  <GraduationCap className="w-3.5 h-3.5 text-purple-600" /> {current.education}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons: Skip | View Profile | Like */}
        <div className="relative z-10 flex items-center justify-center gap-3.5">
          <button
            onClick={() => handleNext(false)}
            aria-label="Skip"
            className="w-12 h-12 rounded-full bg-white shadow-lg border border-pink-100 text-[#ec0075] flex items-center justify-center hover:scale-105 active:scale-95 transition shrink-0"
          >
            <X className="w-6 h-6 stroke-[2.5]" />
          </button>

          <button
            onClick={() => {
              setShowSwipeModal(false);
              navigate('profile-detail', { profileId: current.id });
            }}
            aria-label="View Profile"
            className="px-5 py-2.5 rounded-full bg-sweet-btn text-white text-xs font-extrabold shadow-lg shadow-pink-500/25 flex items-center justify-center gap-1.5 hover:scale-105 active:scale-95 transition"
          >
            <User className="w-3.5 h-3.5" />
            <span>View Profile</span>
          </button>

          <button
            onClick={() => handleNext(true)}
            aria-label="Send Interest"
            className="w-12 h-12 rounded-full bg-white shadow-lg border border-pink-100 text-[#ec0075] flex items-center justify-center hover:scale-105 active:scale-95 transition shrink-0"
          >
            <Heart className="w-6 h-6 fill-[#ec0075]" />
          </button>
        </div>

        {/* Pagination Dots */}
        <div className="flex items-center justify-center gap-1.5 mt-3">
          {deck.slice(0, 3).map((_, d) => (
            <span
              key={d}
              className={`h-1.5 rounded-full transition-all ${
                idx % 3 === d ? 'w-4 bg-[#ec0075]' : 'w-1.5 bg-pink-200'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
