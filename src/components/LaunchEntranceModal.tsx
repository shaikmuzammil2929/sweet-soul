import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

const FLOWER_COLORS = ['#ff1e6e', '#ff69b4', '#ffb6c1', '#ffd700', '#ff4081', '#ffffff'];

interface PetalItem {
  id: number;
  left: number;
  size: number;
  color: string;
  delay: number;
  duration: number;
  drift: number;
  rotate: number;
}

export const LaunchEntranceModal: React.FC<{
  forceOpen?: boolean;
  onClosePreview?: () => void;
}> = ({ forceOpen = false, onClosePreview }) => {
  const { platformSettings, screen } = useApp();
  const launchEnabled = (platformSettings as any)?.launch_mode_enabled !== 0;
  const animEnabled = (platformSettings as any)?.launch_animation_enabled !== 0;
  const announcement =
    (platformSettings as any)?.launch_announcement_text ||
    'Sweet Souls Matrimony';

  const [phase, setPhase] = useState<'checking' | 'playing' | 'revealing' | 'done'>('checking');
  const [countdown, setCountdown] = useState(5);
  const [petals, setPetals] = useState<PetalItem[]>([]);
  const hasStarted = useRef(false);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearAllTimers = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  };

  const spawnCelebrationFlowers = () => {
    const generated: PetalItem[] = Array.from({ length: 55 }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      size: 16 + Math.random() * 18,
      color: FLOWER_COLORS[i % FLOWER_COLORS.length],
      delay: Math.random() * 0.45,
      duration: 2.8 + Math.random() * 1.8,
      drift: (Math.random() - 0.5) * 180,
      rotate: Math.random() * 360,
    }));
    setPetals(generated);
    const cleanup = setTimeout(() => setPetals([]), 5200);
    timersRef.current.push(cleanup);
  };

  const startSequence = (isPreview: boolean) => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (!isPreview && typeof window !== 'undefined') {
      sessionStorage.setItem('sweetSoulsIntroPlayed', 'true');
    }

    setPhase('playing');
    setCountdown(5);
    if (typeof document !== 'undefined') {
      document.body.style.overflow = 'hidden';
    }

    if (reducedMotion || !animEnabled) {
      setPhase('revealing');
      spawnCelebrationFlowers();
      const t = setTimeout(() => {
        if (typeof document !== 'undefined') document.body.style.overflow = 'auto';
        setPhase('done');
        if (isPreview) onClosePreview?.();
      }, 900);
      timersRef.current.push(t);
      return;
    }

    // 5-second countdown: 5 -> 4 -> 3 -> 2 -> 1, then curtains open automatically at 5.0s
    const c4 = setTimeout(() => setCountdown(4), 1000);
    const c3 = setTimeout(() => setCountdown(3), 2000);
    const c2 = setTimeout(() => setCountdown(2), 3000);
    const c1 = setTimeout(() => setCountdown(1), 4000);

    // At 5.0s: grand curtains automatically split open & celebration flowers pop upward
    const revealTimer = setTimeout(() => {
      setPhase('revealing');
      spawnCelebrationFlowers();
    }, 5000);

    // At 6.2s: after 1.2s curtain slide finishes, unmount overlay cleanly
    const finishTimer = setTimeout(() => {
      if (typeof document !== 'undefined') {
        document.body.style.overflow = 'auto';
      }
      setPhase('done');
      if (isPreview) onClosePreview?.();
    }, 6200);

    timersRef.current.push(c4, c3, c2, c1, revealTimer, finishTimer);
  };

  // Single-run session intro guard (never re-triggers on re-render or route change)
  useEffect(() => {
    if (forceOpen) return;
    if (hasStarted.current) return;
    hasStarted.current = true;

    if (screen === 'admin' || !launchEnabled) {
      setPhase('done');
      return;
    }

    const alreadyPlayed =
      typeof window !== 'undefined' &&
      sessionStorage.getItem('sweetSoulsIntroPlayed') === 'true';

    if (alreadyPlayed) {
      setPhase('done');
      return;
    }

    startSequence(false);

    return () => {
      clearAllTimers();
      if (typeof document !== 'undefined') {
        document.body.style.overflow = 'auto';
      }
    };
  }, []);

  // Admin "Preview Launch Page" support
  useEffect(() => {
    if (!forceOpen) return;
    clearAllTimers();
    startSequence(true);
    return () => {
      clearAllTimers();
      if (typeof document !== 'undefined') {
        document.body.style.overflow = 'auto';
      }
    };
  }, [forceOpen]);

  const handleSkip = () => {
    clearAllTimers();
    if (typeof document !== 'undefined') {
      document.body.style.overflow = 'auto';
    }
    if (!forceOpen && typeof window !== 'undefined') {
      sessionStorage.setItem('sweetSoulsIntroPlayed', 'true');
    }
    setPhase('revealing');
    spawnCelebrationFlowers();
    setTimeout(() => {
      setPhase('done');
      if (forceOpen) onClosePreview?.();
    }, 800);
  };

  if (phase === 'checking') return null;

  return (
    <>
      {/* 5-Second Royal Pink Grand Opening Curtains */}
      {phase !== 'done' && (
        <div
          className={`fixed inset-0 w-screen h-screen z-[9999] flex items-center justify-center overflow-hidden select-none transition-opacity duration-1000 ${
            phase === 'revealing' ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
          role="dialog"
          aria-label="Sweet Souls Matrimony Grand Opening"
        >
          {/* Left Royal Pink Curtain */}
          <div
            style={{
              backgroundImage:
                'repeating-linear-gradient(90deg, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.02) 18px, rgba(136,14,79,0.22) 34px, rgba(255,255,255,0.07) 52px), linear-gradient(135deg, #880e4f 0%, #d81b60 48%, #ff4d8d 100%)',
            }}
            className={`absolute inset-y-0 left-0 w-1/2 border-r-2 border-amber-200/60 shadow-2xl transition-transform duration-[1200ms] ease-[cubic-bezier(0.77,0,0.175,1)] ${
              phase === 'revealing' ? '-translate-x-full' : 'translate-x-0'
            }`}
          />

          {/* Right Royal Pink Curtain */}
          <div
            style={{
              backgroundImage:
                'repeating-linear-gradient(90deg, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.02) 18px, rgba(136,14,79,0.22) 34px, rgba(255,255,255,0.07) 52px), linear-gradient(225deg, #880e4f 0%, #d81b60 48%, #ff4d8d 100%)',
            }}
            className={`absolute inset-y-0 right-0 w-1/2 border-l-2 border-amber-200/60 shadow-2xl transition-transform duration-[1200ms] ease-[cubic-bezier(0.77,0,0.175,1)] ${
              phase === 'revealing' ? 'translate-x-full' : 'translate-x-0'
            }`}
          />

          {/* Center Brand Presentation */}
          <div
            className={`relative z-10 text-center px-6 transition-all duration-1000 ${
              phase === 'revealing'
                ? 'scale-110 opacity-0'
                : 'scale-100 opacity-100 animate-fadeInUp'
            }`}
          >
            <div className="inline-block px-5 py-1.5 mb-4 rounded-full border border-pink-200/40 bg-white/10 backdrop-blur-md text-pink-100 text-xs md:text-sm tracking-[0.25em] uppercase font-semibold">
              Where Two Souls Meet Forever
            </div>

            <div className="mb-4 flex justify-center">
              <div className="bg-white/95 rounded-3xl px-6 py-3 shadow-2xl border border-pink-200/70">
                <img
                  src={platformSettings.logo_url || '/assets/logo.png'}
                  alt="Sweet Souls Matrimony"
                  className="h-14 md:h-16 w-auto object-contain"
                />
              </div>
            </div>

            <h1 className="text-3xl md:text-6xl font-serif-brand font-bold text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.35)] tracking-wide">
              {announcement.includes('Sweet Soul') ? 'Sweet Souls Matrimony' : announcement}
            </h1>
            <p className="mt-2 text-xs md:text-base text-pink-100/90 font-medium">
              Find Your Perfect Partner Here
            </p>
            <div className="mt-4 w-36 h-1 mx-auto rounded-full bg-gradient-to-r from-transparent via-amber-200 to-transparent" />

            {/* 5-Second Live Countdown */}
            <div className="mt-5 flex flex-col items-center gap-1.5">
              <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-white/15 backdrop-blur-md border-2 border-amber-200/80 flex items-center justify-center shadow-[0_0_40px_rgba(255,215,0,0.35)]">
                <span className="text-4xl md:text-5xl font-extrabold text-amber-200 drop-shadow">
                  {countdown}
                </span>
              </div>
              <span className="text-[11px] md:text-xs font-bold tracking-widest uppercase text-pink-100/90">
                Opening in {countdown}s...
              </span>
            </div>

            <button
              type="button"
              onClick={handleSkip}
              className="mt-5 inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-white/20 hover:bg-white/30 border border-white/35 text-xs font-bold text-white backdrop-blur-md transition"
            >
              <span>Enter Website</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Celebration Flower Shower & Bounce Effect on Reveal */}
      {petals.length > 0 && (
        <div className="fixed inset-0 z-[9998] pointer-events-none overflow-hidden">
          {petals.map((p) => (
            <div
              key={p.id}
              style={
                {
                  left: `${p.left}%`,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  animationDelay: `${p.delay}s`,
                  animationDuration: `${p.duration}s`,
                  '--drift': `${p.drift}px`,
                  '--rot': `${p.rotate}deg`,
                } as React.CSSProperties
              }
              className="absolute bottom-0 animate-flowerCelebration"
            >
              <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-md">
                <g fill={p.color}>
                  <circle cx="32" cy="14" r="11" />
                  <circle cx="49" cy="26" r="11" />
                  <circle cx="42" cy="46" r="11" />
                  <circle cx="22" cy="46" r="11" />
                  <circle cx="15" cy="26" r="11" />
                </g>
                <circle cx="32" cy="32" r="7" fill="#ffd54f" />
              </svg>
            </div>
          ))}
        </div>
      )}

      <style>{`
        @keyframes fadeInUp {
          0% { opacity: 0; transform: translateY(24px) scale(0.95); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        .animate-fadeInUp {
          animation: fadeInUp 1.1s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        @keyframes flowerCelebration {
          0% {
            transform: translateY(10vh) translateX(0) scale(0.4) rotate(0deg);
            opacity: 0;
          }
          20% {
            opacity: 1;
          }
          45% {
            transform: translateY(-78vh) translateX(calc(var(--drift) * 0.5)) scale(1.1) rotate(var(--rot));
            opacity: 1;
          }
          100% {
            transform: translateY(15vh) translateX(var(--drift)) scale(0.85) rotate(calc(var(--rot) * 2.5));
            opacity: 0;
          }
        }
        .animate-flowerCelebration {
          animation-name: flowerCelebration;
          animation-timing-function: cubic-bezier(0.25, 0.85, 0.35, 1);
          animation-fill-mode: forwards;
        }
      `}</style>
    </>
  );
};
