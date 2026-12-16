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
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden select-none"
      role="dialog"
      aria-label="Sweet Soul Launch Entrance"
    >
      {/* Left & Right Velvet Curtains */}
      <div
        className={`absolute inset-y-0 left-0 w-1/2 bg-gradient-to-br from-[#06184c] via-[#34115e] to-[#7a0a54] transition-transform duration-1000 ease-in-out ${
          curtainOpen ? '-translate-x-full' : 'translate-x-0'
        }`}
      />
      <div
        className={`absolute inset-y-0 right-0 w-1/2 bg-gradient-to-bl from-[#06184c] via-[#34115e] to-[#7a0a54] transition-transform duration-1000 ease-in-out ${
          curtainOpen ? 'translate-x-full' : 'translate-x-0'
        }`}
      />

      {/* Ambient Romantic Glow */}
      <div
        className={`relative z-10 max-w-xl mx-4 text-center text-white space-y-5 transition-opacity duration-500 ${
          curtainOpen ? 'opacity-0 scale-105' : 'opacity-100'
        }`}
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-xs font-bold tracking-wide">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span>GRAND LAUNCHING EXPERIENCE</span>
        </div>

        <div className="bg-white/95 rounded-3xl px-6 py-4 inline-block shadow-2xl border border-white">
          <img
            src={platformSettings.logo_url || '/assets/logo.png'}
            alt="Sweet Soul Matrimony"
            className="h-14 md:h-16 w-auto object-contain mx-auto"
          />
        </div>

        <div className="space-y-2">
          <p className="text-xs md:text-sm font-semibold uppercase tracking-[0.2em] text-pink-200">
            Where Hearts Connect and Forever Begins
          </p>
          <h1 className="text-2xl md:text-4xl font-extrabold leading-tight drop-shadow">
            {announcement}
          </h1>
          {launchDate && (
            <p className="text-xs text-white/80 font-medium">
              Launch Date: {launchDate}
            </p>
          )}
        </div>

        {/* 1 - 2 - 3 Countdown */}
        <div className="flex flex-col items-center gap-2 pt-1">
          <div className="w-24 h-24 rounded-full bg-white/15 backdrop-blur-md border-2 border-amber-300/80 flex items-center justify-center shadow-[0_0_40px_rgba(236,0,117,0.5)]">
            <span className="text-5xl font-black text-amber-300">{count}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-pink-200">
            <Heart className="w-3.5 h-3.5 fill-pink-400 text-pink-400" />
            <span>Opening Sweet Soul Matrimony...</span>
          </div>
        </div>

        <button
          type="button"
          onClick={finishLaunch}
          className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-white/20 hover:bg-white/30 border border-white/35 text-xs font-bold text-white transition"
        >
          <span>Enter Now</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
