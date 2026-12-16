import React from 'react';
import { Heart, Home, MessageCircle, Sparkles, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ScreenName } from '../types/matrimony';

export const BottomNav: React.FC = () => {
  const { screen, navigate, interests, chats } = useApp();

  const pendingInterests = interests.filter(
    (i) => i.direction === 'received' && i.status === 'pending'
  ).length;
  const unreadChats = chats.reduce((acc, c) => acc + c.unread, 0);

  const items: {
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

  return (
    <nav className="fixed sm:sticky lg:hidden bottom-0 left-0 right-0 z-40 px-3 pb-2.5 pt-1.5 bg-gradient-to-t from-[#fdf4fa] via-[#fdf4fa]/95 to-transparent shrink-0 pointer-events-none">
      <div className="max-w-[420px] lg:max-w-xl mx-auto bg-white rounded-[22px] shadow-[0_6px_28px_rgba(12,31,87,0.14)] border border-pink-100/90 px-2 lg:px-4 py-1.5 flex items-center justify-between pointer-events-auto">
        {items.map((item) => {
          const Icon = item.icon;
          const active =
            screen === item.id ||
            (item.id === 'matches' && screen === 'profile-detail') ||
            (item.id === 'chats' && screen === 'chat-thread');

          return (
            <button
              key={item.id}
              onClick={() => navigate(item.id)}
              className={`relative flex flex-col items-center justify-center py-1.5 px-3 rounded-2xl transition-all duration-200 ${
                active
                  ? 'bg-sweet-btn text-white shadow-md shadow-pink-500/25'
                  : 'text-[#0c1f57]/75 hover:text-[#ec0075]'
              }`}
            >
              <Icon className={`w-5 h-5 ${active ? 'stroke-[2.3]' : 'stroke-[1.9]'}`} />
              <span className="text-[11px] font-semibold mt-0.5 leading-none">
                {item.label}
              </span>
              {!active && item.badge !== undefined && item.badge > 0 && (
                <span className="absolute top-0.5 right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-[#ec0075] text-white text-[9px] font-bold flex items-center justify-center">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
