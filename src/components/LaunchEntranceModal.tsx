import React, { useEffect, useState } from 'react';
import { Sparkles, Heart, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const LaunchEntranceModal: React.FC<{
  forceOpen?: boolean;
  onClosePreview?: () => void;
}> = ({ forceOpen = false, onClosePreview }) => {
  const { platformSettings, screen } = useApp();
  const launchEnabled = Boolean((platformSettings as any)?.launch_mode_enabled);
  const animEnabled = (platformSettings as any)?.launch_animation_enabled !== 0;
  const announcement =
    (platformSettings as any)?.launch_announcement_text ||
    'Sweet Soul – Find Your Perfect Partner Here.';
  const launchDate = (platformSettings as any)?.launch_date || '';
  const maxCount = Math.max(1, Number((platformSettings as any)?.launch_countdown_seconds) || 3);

  const [visible, setVisible] = useState(false);
  const [count, setCount] = useState(1);
  const [curtainOpen, setCurtainOpen] = useState(false);

  useEffect(() => {
    if (screen === 'admin' && !forceOpen) {
      setVisible(false);
      return;
    }
    const alreadySeen =
      typeof window !== 'undefined' && sessionStorage.getItem('sweetsoul_launch_seen') === '1';

    if (forceOpen || (launchEnabled && !alreadySeen)) {
      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      setVisible(true);
      setCount(1);
      setCurtainOpen(false);

      if (reducedMotion || !animEnabled) {
        setCurtainOpen(true);
        const doneT = setTimeout(() => finishLaunch(), 900);
        return () => clearTimeout(doneT);
      }

      const stepTimers: ReturnType<typeof setTimeout>[] = [];
      for (let i = 2; i <= maxCount; i++) {
        stepTimers.push(setTimeout(() => setCount(i), (i - 1) * 900));
      }
      stepTimers.push(setTimeout(() => setCurtainOpen(true), maxCount * 900));
      stepTimers.push(setTimeout(() => finishLaunch(), maxCount * 900 + 950));
      return () => stepTimers.forEach(clearTimeout);
    }
  }, [forceOpen, launchEnabled, screen]);

  const finishLaunch = () => {
    if (typeof window !== 'undefined' && !forceOpen) {
      sessionStorage.setItem('sweetsoul_launch_seen', '1');
    }
    setVisible(false);
    onClosePreview?.();
  };

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden select-none pointer-events-auto"
      role="dialog"
      aria-label="Sweet Soul Launch Entrance"
    >
      {/* Left Pink Velvet Curtain */}
      <div
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(255,255,255,0.10) 0px, rgba(255,255,255,0.02) 18px, rgba(130,0,65,0.22) 34px, rgba(255,255,255,0.08) 52px), linear-gradient(135deg, #ff4fa3 0%, #ec0075 48%, #b30059 100%)',
        }}
        className={`absolute inset-y-0 left-0 w-1/2 border-r-4 border-pink-200/80 shadow-[12px_0_40px_rgba(180,0,90,0.45)] transition-transform duration-[1100ms] ease-in-out ${
          curtainOpen ? '-translate-x-full' : 'translate-x-0'
        }`}
      />

      {/* Right Pink Velvet Curtain */}
      <div
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(255,255,255,0.10) 0px, rgba(255,255,255,0.02) 18px, rgba(130,0,65,0.22) 34px, rgba(255,255,255,0.08) 52px), linear-gradient(225deg, #ff4fa3 0%, #ec0075 48%, #b30059 100%)',
        }}
        className={`absolute inset-y-0 right-0 w-1/2 border-l-4 border-pink-200/80 shadow-[-12px_0_40px_rgba(180,0,90,0.45)] transition-transform duration-[1100ms] ease-in-out ${
          curtainOpen ? 'translate-x-full' : 'translate-x-0'
        }`}
      />

      {/* Center Grand Launch Content */}
      <div
        className={`relative z-10 max-w-xl mx-4 text-center text-white space-y-5 transition-all duration-500 ${
          curtainOpen ? 'opacity-0 scale-110' : 'opacity-100 scale-100'
        }`}
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-pink-200/60 text-xs font-extrabold tracking-wide shadow-md">
          <Sparkles className="w-3.5 h-3.5 text-amber-200" />
          <span>GRAND LAUNCHING • SWEET SOUL</span>
        </div>

        <div className="bg-white/95 rounded-3xl px-6 py-4 inline-block shadow-2xl border-2 border-pink-200">
          <img
            src={platformSettings.logo_url || '/assets/logo.png'}
            alt="Sweet Soul Matrimony"
            className="h-14 md:h-16 w-auto object-contain mx-auto"
          />
        </div>

        <div className="space-y-2">
          <p className="text-xs md:text-sm font-bold uppercase tracking-[0.2em] text-pink-100">
            Where Hearts Connect and Forever Begins
          </p>
          <h1 className="text-2xl md:text-4xl font-extrabold leading-tight drop-shadow-md">
            {announcement}
          </h1>
          {launchDate && (
            <p className="text-xs text-pink-100 font-semibold">
              Launch Date: {launchDate}
            </p>
          )}
        </div>

        {/* 1 - 2 - 3 Countdown */}
        <div className="flex flex-col items-center gap-2 pt-1">
          <div className="w-24 h-24 rounded-full bg-white/20 backdrop-blur-md border-2 border-white/80 flex items-center justify-center shadow-[0_0_45px_rgba(255,255,255,0.45)]">
            <span className="text-5xl font-black text-white drop-shadow">{count}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-pink-100">
            <Heart className="w-3.5 h-3.5 fill-white text-white animate-pulse" />
            <span>Launching Sweet Soul Matrimony...</span>
          </div>
        </div>

        <button
          type="button"
          onClick={finishLaunch}
          className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-white text-[#ec0075] hover:bg-pink-50 text-xs font-extrabold shadow-lg transition"
        >
          <span>Enter Now</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
