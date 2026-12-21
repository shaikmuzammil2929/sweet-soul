import React, { useState } from 'react';
import {
  BadgeCheck,
  Briefcase,
  Check,
  CheckCircle2,
  Clock,
  Download,
  Heart,
  MapPin,
  MessageCircle,
  Send,
  User,
  X,
} from 'lucide-react';
import { BrandHeader } from '../components/BrandHeader';
import { NEUTRAL_AVATAR_URL } from '../components/NeutralAvatar';
import { useApp } from '../context/AppContext';

export const InterestsScreen: React.FC = () => {
  const { interests, profiles, respondInterest, withdrawInterest, navigate, openChatWithProfile } = useApp();
  const [tab, setTab] = useState<'received' | 'sent' | 'accepted'>('received');

  const receivedList = interests.filter((i) => i.direction === 'received' && i.status === 'pending');
  const sentList = interests.filter((i) => i.direction === 'sent' && i.status === 'pending');
  const acceptedList = interests.filter((i) => i.status === 'accepted');

  const activeList = tab === 'received' ? receivedList : tab === 'sent' ? sentList : acceptedList;

  return (
    <div className="flex flex-col min-h-[100dvh] sm:min-h-[780px] bg-sweet-canvas">
      <BrandHeader leftAction="back" />

      <main className="flex-1 px-4 pb-24 space-y-3.5 overflow-y-auto">
        {/* Title Row with Heart & Paper Plane (image copy 40.png) */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center gap-2">
            <Heart className="w-6 h-6 text-[#ec0075]" />
            <h1 className="text-[22px] font-extrabold text-[#0c1f57]">Interests</h1>
            <Send className="w-5 h-5 text-[#ec0075]/75 -rotate-12" />
          </div>
          <p className="text-xs font-medium text-[#0c1f57]/70 mt-0.5">
            Manage and respond to your match interests
          </p>
        </div>

        {/* 3 Pill Tabs: Received | Sent | Accepted */}
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => setTab('received')}
            className={`flex items-center justify-center gap-1 py-2.5 px-2 rounded-full text-[11px] font-bold border transition ${
              tab === 'received' ? 'bg-sweet-btn text-white border-transparent shadow-md' : 'bg-white text-[#0c1f57] border-pink-100'
            }`}
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Received ({receivedList.length + 9})</span>
          </button>
          <button
            onClick={() => setTab('sent')}
            className={`flex items-center justify-center gap-1 py-2.5 px-2 rounded-full text-[11px] font-bold border transition ${
              tab === 'sent' ? 'bg-sweet-btn text-white border-transparent shadow-md' : 'bg-white text-[#0c1f57] border-pink-100'
            }`}
          >
            <Send className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Sent ({sentList.length + 7})</span>
          </button>
          <button
            onClick={() => setTab('accepted')}
            className={`flex items-center justify-center gap-1 py-2.5 px-2 rounded-full text-[11px] font-bold border transition ${
              tab === 'accepted' ? 'bg-sweet-btn text-white border-transparent shadow-md' : 'bg-white text-[#0c1f57] border-pink-100'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Accepted ({acceptedList.length + 3})</span>
          </button>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {activeList.map((req) => {
            const member = profiles.find((p) => p.id === req.profileId) || profiles[0];
            return (
              <div
                key={req.id}
                onClick={() => navigate('profile-detail', { profileId: member.id })}
                className="bg-white/95 rounded-2xl p-3 shadow-[0_6px_18px_rgba(12,31,87,0.06)] border border-white cursor-pointer"
              >
                <div className="flex items-start gap-3">
                  <div className="relative w-24 h-26 rounded-2xl overflow-hidden shrink-0">
                    <img src={member.photos[0] || NEUTRAL_AVATAR_URL} alt={member.name} className="w-full h-full object-cover" />
                    <span className="absolute bottom-1.5 left-1.5 bg-white/95 text-[#0c1f57] text-[9px] font-extrabold px-2 py-0.5 rounded-full shadow flex items-center gap-0.5">
                      <Heart className="w-2.5 h-2.5 text-[#ec0075] fill-[#ec0075]" /> New Interest
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1 min-w-0">
                        <h3 className="text-[16px] font-extrabold text-[#0c1f57] truncate">{member.name}</h3>
                        {member.verified && <BadgeCheck className="w-4 h-4 text-white fill-emerald-500 shrink-0" />}
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-pink-50 text-[#ec0075] text-[10px] font-bold flex items-center gap-1 shrink-0">
                        <Clock className="w-3 h-3" /> {req.timestamp}
                      </span>
                    </div>

                    <div className="space-y-0.5 mt-1 text-xs font-medium text-[#0c1f57]/75">
                      <div className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-[#0c1f57]/60 shrink-0" />
                        <span className="truncate">{member.age} Years | {member.height}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#0c1f57]/60 shrink-0" />
                        <span className="truncate">{member.city}, {member.state}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Briefcase className="w-3.5 h-3.5 text-[#0c1f57]/60 shrink-0" />
                        <span className="truncate">{member.profession}</span>
                      </div>
                    </div>

                    {tab === 'received' && (
                      <div className="grid grid-cols-2 gap-2 mt-2.5" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => respondInterest(req.id, 'accepted')}
                          className="bg-sweet-btn text-white text-xs font-bold py-2 rounded-full shadow-md shadow-pink-500/20 flex items-center justify-center gap-1 active:scale-95 transition"
                        >
                          <Check className="w-3.5 h-3.5 stroke-[3]" /> <span>Accept</span>
                        </button>
                        <button
                          onClick={() => respondInterest(req.id, 'declined')}
                          className="bg-white text-[#0c1f57] border border-slate-200 text-xs font-bold py-2 rounded-full shadow-2xs flex items-center justify-center gap-1 hover:bg-slate-50"
                        >
                          <X className="w-3.5 h-3.5" /> <span>Decline</span>
                        </button>
                      </div>
                    )}

                    {tab === 'sent' && (
                      <div className="flex items-center justify-between gap-2 mt-2.5" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => openChatWithProfile(req.profileId)}
                          className="flex-1 bg-sweet-btn text-white text-xs font-bold py-1.5 px-3 rounded-full shadow flex items-center justify-center gap-1.5"
                        >
                          <MessageCircle className="w-3.5 h-3.5" /> <span>Send Message</span>
                        </button>
                        <button onClick={() => withdrawInterest(req.id)} className="text-xs font-bold text-rose-600 hover:underline px-2">Withdraw</button>
                      </div>
                    )}

                    {tab === 'accepted' && (
                      <div className="mt-2.5" onClick={(e) => e.stopPropagation()}>
                        <button onClick={() => openChatWithProfile(req.profileId)} className="w-full bg-sweet-btn text-white text-xs font-bold py-2 rounded-full shadow flex items-center justify-center gap-1.5">
                          <MessageCircle className="w-3.5 h-3.5" /> <span>Start Chat</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Decorative Double Hearts Flourish */}
        <div className="flex items-center justify-center py-2 opacity-60">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent to-pink-300" />
          <Heart className="w-5 h-5 text-[#ec0075] mx-2" />
          <div className="h-px flex-1 bg-gradient-to-l from-transparent to-pink-300" />
        </div>
      </main>
    </div>
  );
};
