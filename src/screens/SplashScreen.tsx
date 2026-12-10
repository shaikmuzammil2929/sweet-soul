import React, { useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const SplashScreen: React.FC = () => {
  const { navigate } = useApp();
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const fallback = setTimeout(() => {
      navigate('auth');
    }, 6500);
    return () => clearTimeout(fallback);
  }, []);

  return (
    <div
      onClick={() => navigate('auth')}
      className="relative w-full h-full min-h-[100dvh] sm:min-h-[780px] flex flex-col justify-end overflow-hidden cursor-pointer select-none bg-[#0b1b4f]"
    >
      {/* Animated Splash Video */}
      <video
        ref={videoRef}
        src="/assets/splash.mp4"
        autoPlay
        muted
        playsInline
        onEnded={() => navigate('auth')}
        poster="/assets/splash.png"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />

      {/* Subtle Skip / Get Started pill */}
      <div className="relative z-10 pb-8 px-6 flex flex-col items-center">
        <button
          onClick={(e) => {
            e.stopPropagation();
            navigate('auth');
          }}
          className="inline-flex items-center gap-2 bg-white/85 backdrop-blur-md text-[#0c1f57] font-bold text-sm px-5 py-2.5 rounded-full shadow-lg border border-white/60 hover:bg-white active:scale-95 transition"
        >
          <span>Get Started</span>
          <ArrowRight className="w-4 h-4 text-[#ec0075]" />
        </button>
      </div>
    </div>
  );
};
