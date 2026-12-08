import React, { useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const SplashScreen: React.FC = () => {
  const { navigate } = useApp();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('auth');
    }, 2600);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      onClick={() => navigate('auth')}
      className="relative w-full h-full min-h-[100dvh] sm:min-h-[780px] flex flex-col justify-end overflow-hidden cursor-pointer select-none bg-[#fce9f5]"
    >
      {/* Exact provided Splash Screen image (image copy.png) */}
      <img
        src="/assets/splash.png"
        alt="Sweet Souls Matrimony — Find Your Perfect Partner Here"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />

      {/* Subtle interactive continue pill at bottom */}
      <div className="relative z-10 pb-8 px-6 flex flex-col items-center">
        <button
          onClick={(e) => {
            e.stopPropagation();
            navigate('auth');
          }}
          className="inline-flex items-center gap-2 bg-white/90 backdrop-blur-md text-[#0c1f57] font-bold text-sm px-5 py-2.5 rounded-full shadow-lg border border-pink-200 hover:bg-white active:scale-95 transition"
        >
          <span>Get Started</span>
          <ArrowRight className="w-4 h-4 text-[#ec0075]" />
        </button>
      </div>
    </div>
  );
};
