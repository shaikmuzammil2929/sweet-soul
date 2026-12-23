import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

const TAGLINE = 'Find Your Perfect Partner Here';

export const SplashScreen: React.FC = () => {
  const { navigate, isAuthenticated } = useApp();
  const [typedCount, setTypedCount] = useState(0);

  useEffect(() => {
    const typeTimer = setInterval(() => {
      setTypedCount((prev) => {
        if (prev >= TAGLINE.length) {
          clearInterval(typeTimer);
          return prev;
        }
        return prev + 1;
      });
    }, 65);

    const navTimer = setTimeout(() => {
      navigate(isAuthenticated ? 'home' : 'auth');
    }, 5200);

    return () => {
      clearInterval(typeTimer);
      clearTimeout(navTimer);
    };
  }, [isAuthenticated, navigate]);

  return (
    <div
      onClick={() => navigate(isAuthenticated ? 'home' : 'auth')}
      className="relative w-full h-full min-h-[100dvh] lg:min-h-[calc(100dvh-2rem)] flex items-center justify-center overflow-hidden cursor-pointer select-none bg-gradient-to-br from-[#06184c] via-[#132f7a] to-[#5e0f4c]"
    >
      <style>{`
        @keyframes splashCoupleCloser {
          0% { transform: scale(1); opacity: 0.92; }
          100% { transform: scale(1.045); opacity: 1; }
        }
        @keyframes logoShineSweep {
          0% { transform: translateX(-140%) skewX(-22deg); opacity: 0; }
          30% { opacity: 0.75; }
          60% { opacity: 0.75; }
          100% { transform: translateX(220%) skewX(-22deg); opacity: 0; }
        }
        @keyframes heartGlowPulse {
          0%, 100% { transform: scale(0.95); opacity: 0.45; }
          50% { transform: scale(1.16); opacity: 0.95; }
        }
        @keyframes sparkleTwinkle {
          0%, 100% { transform: scale(0.6) rotate(0deg); opacity: 0.3; }
          50% { transform: scale(1.25) rotate(25deg); opacity: 1; }
        }
      `}</style>

      {/* Ambient Blurred Backdrop for Desktop */}
      <img
        src="/assets/splash.png"
        alt=""
        aria-hidden="true"
        className="hidden md:block absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-50 pointer-events-none"
      />

      {/* Exact 9:16 Splash Stage so image + overlays stay 100% aligned on mobile & desktop */}
      <div
        className="relative w-full h-[100dvh] md:h-[min(94dvh,860px)] md:w-auto md:aspect-[9/16] overflow-hidden md:rounded-3xl md:shadow-[0_24px_70px_rgba(0,0,0,0.45)]"
        style={{ animation: 'splashCoupleCloser 5s ease-out forwards' }}
      >
        {/* Base Splash Image (image copy 102.png) */}
        <img
          src="/assets/splash.png"
          alt="Sweet Souls Matrimony"
          className="w-full h-full object-cover object-center"
        />

        {/* 1. Top Logo Bright Shine & Shimmer Sweep */}
        <div
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-[11%] w-[74%] h-[26%] rounded-full overflow-hidden"
          style={{ mixBlendMode: 'screen' }}
        >
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(255,248,210,0.65) 0%, rgba(255,215,128,0.28) 45%, rgba(255,255,255,0) 75%)',
              animation: 'heartGlowPulse 2.2s ease-in-out infinite',
            }}
          />
          <div
            className="absolute inset-y-0 w-1/2"
            style={{
              background:
                'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.85) 50%, rgba(255,255,255,0) 100%)',
              animation: 'logoShineSweep 2.6s ease-in-out infinite',
            }}
          />
        </div>

        {/* 2. Typewriter Text Animation over "Find Your Perfect Partner Here" Pill */}
        <div className="pointer-events-none absolute left-[12%] right-[12%] top-[49.3%] h-[4.9%] flex items-center justify-center rounded-full bg-gradient-to-r from-[#061c4d] via-[#0a2b6e] to-[#061c4d] px-3 shadow-inner">
          <span
            className="text-white font-serif italic tracking-wide text-[clamp(11px,3.5vw,16px)] md:text-[15px] whitespace-nowrap drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]"
          >
            {TAGLINE.slice(0, typedCount)}
            {typedCount < TAGLINE.length && (
              <span className="inline-block w-[2px] h-[1em] bg-[#ffd86b] ml-0.5 align-middle animate-pulse" />
            )}
          </span>
        </div>

        {/* 3. Upper Intertwined Love Symbol Shine */}
        <div
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-[54.2%] w-[16%] h-[5.5%] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(255,230,150,0.7) 0%, rgba(236,0,117,0.35) 50%, rgba(255,255,255,0) 75%)',
            mixBlendMode: 'screen',
            animation: 'heartGlowPulse 1.8s ease-in-out infinite',
          }}
        />

        {/* 4. Bottom Glowing Golden Love Symbol Shine + Sparkles */}
        <div
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-[2.2%] w-[34%] h-[11%] rounded-full"
          style={{ mixBlendMode: 'screen' }}
        >
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(255,245,190,0.92) 0%, rgba(255,196,70,0.5) 45%, rgba(255,255,255,0) 75%)',
              animation: 'heartGlowPulse 1.6s ease-in-out infinite',
            }}
          />
          <span
            className="absolute top-[12%] left-[18%] w-2.5 h-2.5 rounded-full bg-white shadow-[0_0_10px_#fff5b8]"
            style={{ animation: 'sparkleTwinkle 1.4s ease-in-out infinite' }}
          />
          <span
            className="absolute top-[18%] right-[16%] w-2 h-2 rounded-full bg-[#ffe699] shadow-[0_0_10px_#ffd24d]"
            style={{ animation: 'sparkleTwinkle 1.7s ease-in-out 0.4s infinite' }}
          />
        </div>

        {/* Subtle Skip / Get Started pill */}
        <div className="absolute bottom-3 right-3 z-20">
          <button
            onClick={(e) => {
              e.stopPropagation();
              navigate(isAuthenticated ? 'home' : 'auth');
            }}
            className="inline-flex items-center gap-1.5 bg-white/85 backdrop-blur-md text-[#0c1f57] font-bold text-xs px-3.5 py-1.5 rounded-full shadow-lg border border-white/60 hover:bg-white active:scale-95 transition"
          >
            <span>Continue</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#ec0075]" />
          </button>
        </div>
      </div>
    </div>
  );
};
