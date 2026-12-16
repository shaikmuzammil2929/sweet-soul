import React, { useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const SplashScreen: React.FC = () => {
  const { navigate, isAuthenticated } = useApp();
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const fallback = setTimeout(() => {
      navigate(isAuthenticated ? 'home' : 'auth');
    }, 6500);
    return () => clearTimeout(fallback);
  }, [isAuthenticated]);

  return (
    <div
      onClick={() => navigate(isAuthenticated ? 'home' : 'auth')}
      className="relative w-full h-full min-h-[100dvh] lg:min-h-[calc(100dvh-2rem)] flex flex-col items-center justify-end overflow-hidden cursor-pointer select-none bg-gradient-to-br from-[#06184c] via-[#132f7a] to-[#5e0f4c]"
    >
      {/* Ambient Blurred Backdrop for Desktop */}
      <img
        src="/assets/splash.png"
        alt=""
        aria-hidden="true"
        className="hidden md:block absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-45 pointer-events-none"
      />

      {/* Animated Splash Video */}
      <video
        ref={videoRef}
        src="/assets/splash.mp4"
        autoPlay
        muted
        playsInline
        onEnded={() => navigate(isAuthenticated ? 'home' : 'auth')}
        poster="/assets/splash.png"
        className="absolute inset-0 w-full h-full object-cover md:object-contain object-center"
      />

      {/* Subtle Skip / Get Started pill */}
      <div className="relative z-10 pb-8 px-6 flex flex-col items-center">
        <button
          onClick={(e) => {
            e.stopPropagation();
            navigate(isAuthenticated ? 'home' : 'auth');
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
