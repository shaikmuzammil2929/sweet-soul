import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';

const FLOWER_COLORS = [
  '#ff1e6e',
  '#ff69b4',
  '#ffb6c1',
  '#ffd700',
  '#ff4081',
  '#ffffff',
  '#f59e0b',
  '#ec4899',
];

interface CelebrationPiece {
  id: number;
  kind: 'flower' | 'sparkle' | 'ribbon';
  startX: number;
  size: number;
  color: string;
  delay: number;
  duration: number;
  peakY: number;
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
    (platformSettings as any)?.launch_announcement_text || 'Sweet Souls Matrimony';

  const [phase, setPhase] = useState<'checking' | 'playing' | 'revealing' | 'done'>('checking');
  const [countdown, setCountdown] = useState(5);
  const [pieces, setPieces] = useState<CelebrationPiece[]>([]);
  const hasStarted = useRef(false);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearAllTimers = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  };

  const spawnHugeCelebration = () => {
    const generated: CelebrationPiece[] = Array.from({ length: 120 }).map((_, i) => {
      const cannon = i % 3; // 0: left cannon, 1: right cannon, 2: center/full-width shower
      const startX =
        cannon === 0
          ? 4 + Math.random() * 18
          : cannon === 1
            ? 78 + Math.random() * 18
            : Math.random() * 100;
      const drift =
        cannon === 0
          ? 120 + Math.random() * 280
          : cannon === 1
            ? -(120 + Math.random() * 280)
            : (Math.random() - 0.5) * 260;

      return {
        id: i,
        kind: i % 5 === 0 ? 'ribbon' : i % 3 === 0 ? 'sparkle' : 'flower',
        startX,
        size: i % 5 === 0 ? 12 + Math.random() * 10 : 18 + Math.random() * 22,
        color: FLOWER_COLORS[i % FLOWER_COLORS.length],
        delay: Math.random() * 0.55,
        duration: 3.0 + Math.random() * 2.0,
        peakY: -(68 + Math.random() * 24),
        drift,
        rotate: Math.random() * 360,
      };
    });
    setPieces(generated);
    const cleanup = setTimeout(() => setPieces([]), 5600);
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
      spawnHugeCelebration();
      const t = setTimeout(() => {
        if (typeof document !== 'undefined') document.body.style.overflow = 'auto';
        setPhase('done');
        if (isPreview) onClosePreview?.();
      }, 1000);
      timersRef.current.push(t);
      return;
    }

    // Second-by-second 5, 4, 3, 2, 1 countdown
    const c4 = setTimeout(() => setCountdown(4), 1000);
    const c3 = setTimeout(() => setCountdown(3), 2000);
    const c2 = setTimeout(() => setCountdown(2), 3000);
    const c1 = setTimeout(() => setCountdown(1), 4000);

    // At 5.0s: curtains automatically open + huge celebration cannon & flower shower
    const revealTimer = setTimeout(() => {
      setPhase('revealing');
      spawnHugeCelebration();
    }, 5000);

    // At 6.3s: after curtain reveal completes, unmount overlay cleanly
    const finishTimer = setTimeout(() => {
      if (typeof document !== 'undefined') {
        document.body.style.overflow = 'auto';
      }
      setPhase('done');
      if (isPreview) onClosePreview?.();
    }, 6300);

    timersRef.current.push(c4, c3, c2, c1, revealTimer, finishTimer);
  };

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
    spawnHugeCelebration();
    setTimeout(() => {
      setPhase('done');
      if (forceOpen) onClosePreview?.();
    }, 900);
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
          aria-label="Sweet Souls Matrimony Grand Launch"
        >
          {/* Left Royal Pink Curtain */}
          <div
            style={{
              backgroundImage:
                'repeating-linear-gradient(90deg, rgba(255,255,255,0.09) 0px, rgba(255,255,255,0.02) 18px, rgba(136,14,79,0.24) 34px, rgba(255,255,255,0.07) 52px), linear-gradient(135deg, #880e4f 0%, #d81b60 48%, #ff4d8d 100%)',
            }}
            className={`absolute inset-y-0 left-0 w-1/2 border-r-4 border-amber-200/75 shadow-2xl transition-transform duration-[1250ms] ease-[cubic-bezier(0.77,0,0.175,1)] ${
              phase === 'revealing' ? '-translate-x-full' : 'translate-x-0'
            }`}
          />

          {/* Right Royal Pink Curtain */}
          <div
            style={{
              backgroundImage:
                'repeating-linear-gradient(90deg, rgba(255,255,255,0.09) 0px, rgba(255,255,255,0.02) 18px, rgba(136,14,79,0.24) 34px, rgba(255,255,255,0.07) 52px), linear-gradient(225deg, #880e4f 0%, #d81b60 48%, #ff4d8d 100%)',
            }}
            className={`absolute inset-y-0 right-0 w-1/2 border-l-4 border-amber-200/75 shadow-2xl transition-transform duration-[1250ms] ease-[cubic-bezier(0.77,0,0.175,1)] ${
              phase === 'revealing' ? 'translate-x-full' : 'translate-x-0'
            }`}
          />

          {/* Center Brand & Second-by-Second 5-4-3-2-1 Countdown */}
          <div
            className={`relative z-10 text-center px-6 transition-all duration-1000 ${
              phase === 'revealing'
                ? 'scale-110 opacity-0'
                : 'scale-100 opacity-100 animate-fadeInUp'
            }`}
          >
            <div className="inline-flex items-center gap-2 px-5 py-1.5 mb-4 rounded-full border border-pink-200/50 bg-white/15 backdrop-blur-md text-pink-100 text-xs md:text-sm tracking-[0.22em] uppercase font-bold">
              <Sparkles className="w-4 h-4 text-amber-200" />
              <span>Grand Launching • Where Two Souls Meet Forever</span>
            </div>

            <div className="mb-4 flex justify-center">
              <div className="bg-white/95 rounded-3xl px-6 py-3 shadow-2xl border-2 border-amber-200/80">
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
            <p className="mt-1.5 text-xs md:text-base text-pink-100/95 font-medium">
              Find Your Perfect Partner Here
            </p>

            {/* Animated 5, 4, 3, 2, 1 Countdown */}
            <div className="mt-6 flex flex-col items-center gap-2">
              <div
                key={countdown}
                className="w-24 h-24 md:w-28 md:h-28 rounded-full bg-white/20 backdrop-blur-md border-4 border-amber-200 flex items-center justify-center shadow-[0_0_55px_rgba(255,215,0,0.5)] animate-countPop"
              >
                <span className="text-5xl md:text-6xl font-black text-amber-200 drop-shadow-lg">
                  {countdown}
                </span>
              </div>
              <p className="text-xs md:text-sm font-extrabold tracking-widest uppercase text-white/95">
                Grand Opening in {countdown} {countdown === 1 ? 'Second' : 'Seconds'}...
              </p>
            </div>

            <button
              type="button"
              onClick={handleSkip}
              className="mt-5 inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-white/20 hover:bg-white/30 border border-white/40 text-xs font-bold text-white backdrop-blur-md transition"
            >
              <span>Open Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Huge Launch Celebration: 120 Flower Petals, Golden Sparkles & Ribbon Streamers */}
      {pieces.length > 0 && (
        <div className="fixed inset-0 z-[9998] pointer-events-none overflow-hidden">
          {pieces.map((p) => (
            <div
              key={p.id}
              style={
                {
                  left: `${p.startX}%`,
                  width: `${p.size}px`,
                  height: `${p.kind === 'ribbon' ? p.size * 1.9 : p.size}px`,
                  animationDelay: `${p.delay}s`,
                  animationDuration: `${p.duration}s`,
                  '--peakY': `${p.peakY}vh`,
                  '--drift': `${p.drift}px`,
                  '--rot': `${p.rotate}deg`,
                } as React.CSSProperties
              }
              className="absolute bottom-0 animate-flowerCelebration"
            >
              {p.kind === 'ribbon' ? (
                <div
                  className="w-full h-full rounded-full shadow-md"
                  style={{ backgroundColor: p.color }}
                />
              ) : p.kind === 'sparkle' ? (
                <svg viewBox="0 0 24 24" className="w-full h-full drop-shadow-md">
                  <path
                    fill={p.color}
                    d="M12 0L14.8 9.2L24 12L14.8 14.8L12 24L9.2 14.8L0 12L9.2 9.2Z"
                  />
                </svg>
              ) : (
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
              )}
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
          animation: fadeInUp 1s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        @keyframes countPop {
          0% { transform: scale(0.55); opacity: 0.3; }
          50% { transform: scale(1.16); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
        .animate-countPop {
          animation: countPop 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        @keyframes flowerCelebration {
          0% {
            transform: translateY(8vh) translateX(0) scale(0.35) rotate(0deg);
            opacity: 0;
          }
          15% {
            opacity: 1;
          }
          42% {
            transform: translateY(var(--peakY)) translateX(calc(var(--drift) * 0.45)) scale(1.18) rotate(var(--rot));
            opacity: 1;
          }
          100% {
            transform: translateY(18vh) translateX(var(--drift)) scale(0.9) rotate(calc(var(--rot) * 2.8));
            opacity: 0;
          }
        }
        .animate-flowerCelebration {
          animation-name: flowerCelebration;
          animation-timing-function: cubic-bezier(0.22, 0.85, 0.35, 1);
          animation-fill-mode: forwards;
        }
      `}</style>
    </>
  );
};
