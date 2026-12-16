import React from 'react';
import {
  Headphones,
  Heart,
  Home,
  LogOut,
  MessageCircle,
  Settings,
  Sparkles,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ScreenName } from '../types/matrimony';

export const DesktopSidebar: React.FC = () => {
  const { screen, navigate, chats, interests, platformSettings, logoutUser } = useApp();

  const pendingInterests = interests.filter(
    (i) => i.direction === 'received' && i.status === 'pending'
  ).length;
  const unreadChats = chats.reduce((acc, c) => acc + c.unread, 0);

  const primaryItems: {
    id: ScreenName;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'matches', label: 'Matches', icon: Sparkles },
    { id: 'interests', label: 'Interests', icon: Heart, badge: pendingInterests },
    { id: 'chats', label: 'Chat', icon: MessageCircle, badge: unreadChats },
    { id: 'my-profile', label: 'Profile', icon: User },
  ];

  const isItemActive = (id: ScreenName) =>
    screen === id ||
    (id === 'matches' && screen === 'profile-detail') ||
    (id === 'chats' && screen === 'chat-thread');

  return (
    <aside className="hidden lg:flex lg:flex-col w-60 shrink-0 bg-white border-r border-pink-100/80 justify-between select-none">
      <div>
        {/* Brand Logo */}
        <div className="px-5 pt-5 pb-4 flex items-center justify-center">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="focus:outline-none"
          >
            <img
              src={platformSettings.logo_url || '/assets/logo.png'}
              alt={platformSettings.platform_name || 'Sweet Souls Matrimony'}
              className="h-14 w-auto object-contain"
            />
          </button>
        </div>

        {/* Primary Navigation */}
        <nav className="px-3 space-y-1">
          {primaryItems.map((item) => {
            const Icon = item.icon;
            const active = isItemActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-sm transition ${
                  active
                    ? 'bg-pink-50 text-[#ec0075] font-extrabold shadow-2xs'
                    : 'text-[#0c1f57]/75 font-semibold hover:bg-pink-50/50 hover:text-[#ec0075]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className={`w-5 h-5 ${active ? 'text-[#ec0075]' : 'text-[#0c1f57]/60'}`} />
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#ec0075] text-white text-[11px] font-bold flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mx-4 my-3 border-t border-pink-100/80" />

        {/* Secondary Navigation */}
        <nav className="px-3 space-y-1">
          <button
            type="button"
            onClick={() => navigate('my-profile')}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold text-[#0c1f57]/75 hover:bg-pink-50/50 hover:text-[#ec0075] transition"
          >
            <Settings className="w-5 h-5 text-[#0c1f57]/60" />
            <span>Settings</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('support')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm transition ${
              screen === 'support'
                ? 'bg-pink-50 text-[#ec0075] font-extrabold'
                : 'text-[#0c1f57]/75 font-semibold hover:bg-pink-50/50 hover:text-[#ec0075]'
            }`}
          >
            <Headphones className="w-5 h-5 text-[#0c1f57]/60" />
            <span>Help &amp; Support</span>
          </button>
          <button
            type="button"
            onClick={logoutUser}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold text-[#0c1f57]/75 hover:bg-rose-50 hover:text-rose-600 transition"
          >
            <LogOut className="w-5 h-5 text-[#0c1f57]/60" />
            <span>Logout</span>
          </button>
        </nav>
      </div>

      {/* Subtle Bottom Decorative Heart */}
      <div className="relative px-4 pt-6 pb-5 flex items-center justify-center bg-gradient-to-t from-pink-50/80 to-transparent">
        <div className="w-16 h-16 rounded-full bg-pink-100/70 flex items-center justify-center border border-pink-200/70">
          <Heart className="w-8 h-8 text-[#ec0075] fill-[#ec0075]/25" />
        </div>
      </div>
    </aside>
  );
};
