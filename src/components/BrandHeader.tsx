import React from 'react';
import { ArrowLeft, Bell, Menu, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface BrandHeaderProps {
  leftAction?: 'menu' | 'back' | 'none';
  rightAction?: 'notifications' | 'search' | 'none';
  onSearchClick?: () => void;
}

export const BrandHeader: React.FC<BrandHeaderProps> = ({
  leftAction = 'back',
  rightAction = 'none',
  onSearchClick,
}) => {
  const { goBack, setDrawerOpen, navigate, notifications, platformSettings } = useApp();
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="relative bg-sweet-header pt-3 pb-7 px-4 text-white shrink-0 select-none overflow-hidden">
      <div className="relative z-10 flex items-center justify-between">
        {/* Left button */}
        <div className="w-10 flex items-center justify-start">
          {leftAction === 'menu' && (
            <button
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="p-2 -ml-2 rounded-full hover:bg-white/15 active:scale-95 transition"
            >
              <Menu className="w-6 h-6 text-white" />
            </button>
          )}
          {leftAction === 'back' && (
            <button
              onClick={goBack}
              aria-label="Go back"
              className="p-2 -ml-2 rounded-full hover:bg-white/15 active:scale-95 transition"
            >
              <ArrowLeft className="w-6 h-6 text-white" />
            </button>
          )}
        </div>

        {/* Center Brand Logo & Enhanced Title */}
        <button
          onClick={() => navigate('home')}
          className={`flex items-center justify-center gap-1.5 sm:gap-2.5 bg-white/95 backdrop-blur-sm px-3 sm:px-5 py-1.5 rounded-full shadow-lg border border-white/70 active:scale-95 transition max-w-[calc(100%-84px)] min-w-0 ${
            platformSettings.header_animation_enabled !== 0 ? 'animate-[pulse_4s_ease-in-out_infinite]' : ''
          }`}
        >
          <img
            src={platformSettings.logo_url || '/assets/logo.png'}
            alt={platformSettings.header_title || platformSettings.platform_name || 'Sweet Souls Matrimony'}
            className="h-6 sm:h-8 w-auto object-contain shrink-0"
          />
          <span className="text-[12px] sm:text-base font-extrabold tracking-tight bg-gradient-to-r from-[#0c1f57] via-[#ec0075] to-[#b8860b] bg-clip-text text-transparent whitespace-nowrap">
            {platformSettings.header_title || platformSettings.platform_name || 'Sweet Souls Matrimony'}
          </span>
        </button>

        {/* Right button */}
        <div className="w-10 flex items-center justify-end">
          {rightAction === 'notifications' && (
            <button
              onClick={() => navigate('notifications')}
              aria-label="Notifications"
              className="relative p-2 -mr-2 rounded-full hover:bg-white/15 active:scale-95 transition"
            >
              <Bell className="w-6 h-6 text-white" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#ff1b8d] text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-[#1c4eb8]">
                  {unreadCount}
                </span>
              )}
            </button>
          )}
          {rightAction === 'search' && (
            <button
              onClick={onSearchClick || (() => navigate('matches'))}
              aria-label="Search"
              className="p-2 -mr-2 rounded-full hover:bg-white/15 active:scale-95 transition"
            >
              <Search className="w-6 h-6 text-white" />
            </button>
          )}
        </div>
      </div>

      {/* Signature curved pink/white bottom wave */}
      <svg
        viewBox="0 0 400 28"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 w-full h-6 pointer-events-none"
      >
        <path
          d="M0,8 C90,28 190,0 285,12 C340,18 375,14 400,6 L400,28 L0,28 Z"
          fill="rgba(255, 42, 146, 0.45)"
        />
        <path
          d="M0,15 C110,32 220,4 315,16 C360,21 385,18 400,12 L400,28 L0,28 Z"
          fill="#fcf4fa"
        />
      </svg>
    </header>
  );
};
