import React, { useState } from 'react';
import {
  BadgeCheck,
  Briefcase,
  Check,
  CheckCircle2,
  Clock,
  Download,
  MapPin,
  MessageCircle,
  Send,
  User,
  X,
} from 'lucide-react';
import { BrandHeader } from '../components/BrandHeader';
import { BottomNav } from '../components/BottomNav';
import { useApp } from '../context/AppContext';

export const InterestsScreen: React.FC = () => {
  const {
    interests,
    profiles,
    respondInterest,
    withdrawInterest,
    navigate,
  } = useApp();

  const [tab, setTab] = useState<'received' | 'sent' | 'accepted'>('received');

  const receivedList = interests.filter((i) => i.direction === 'received' && i.status === 'pending');
  const sentList = interests.filter((i) => i.direction === 'sent' && i.status === 'pending');
  const acceptedList = interests.filter((i) => i.status === 'accepted');

  const activeList =
    tab === 'received' ? receivedList : tab === 'sent' ? sentList : acceptedList;

  return (
    <div className="flex flex-col min-h-[100dvh] sm:min-h-[780px] bg-sweet-canvas">
      <BrandHeader leftAction="back" />

      <main className="flex-1 px-4 pb-4 space-y-3.5 overflow-y-auto">
        <h1 className="text-[22px] font-extrabold text-center text-[#0c1f57]">Interests</h1>

        {/* Segmented Tabs: Received (12) | Sent (8) | Accepted (5) */}
        <div className="bg-white rounded-full p-1 shadow-sm border border-pink-100/80 grid grid-cols-3 gap-1">
          <button
            onClick={() => setTab('received')}
            className={`flex items-center justify-center gap-1 py-2 px-2 rounded-full text-[11px] font-bold transition ${
              tab === 'received' ? 'bg-sweet-btn text-white shadow' : 'text-[#0c1f57]'
            }`}
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Received ({receivedList.length + 9})</span>
          </button>
          <button
            onClick={() => setTab('sent')}
            className={`flex items-center justify-center gap-1 py-2 px-2 rounded-full text-[11px] font-bold transition ${
              tab === 'sent' ? 'bg-sweet-btn text-white shadow' : 'text-[#0c1f57]'
            }`}
          >
            <Send className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Sent ({sentList.length + 7})</span>
          </button>
          <button
            onClick={() => setTab('accepted')}
            className={`flex items-center justify-center gap-1 py-2 px-2 rounded-full text-[11px] font-bold transition ${
              tab === 'accepted' ? 'bg-sweet-btn text-white shadow' : 'text-[#0c1f57]'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Accepted ({acceptedList.length + 3})</span>
          </button>
        </div>

        {/* Interest Cards */}
        <div className="space-y-3">
          {activeList.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center border border-pink-100">
              <p className="text-sm font-bold text-[#0c1f57]/70">
                No interests in this tab right now.
              </p>
            </div>
          ) : (
            activeList.map((req) => {
              const member = profiles.find((p) => p.id === req.profileId) || profiles[0];
              return (
                <div
                  key={req.id}
                  onClick={() => navigate('profile-detail', { profileId: member.id })}
                  className="bg-white rounded-2xl p-3 shadow-[0_3px_15px_rgba(12,31,87,0.06)] border border-pink-100/80 cursor-pointer"
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={member.photos[0]}
                      alt={member.name}
                      className="w-24 h-24 rounded-xl object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1 min-w-0">
                          <h3 className="text-[16px] font-extrabold text-[#0c1f57] truncate">
                            {member.name}
                          </h3>
                          {member.verified && (
                            <BadgeCheck className="w-4 h-4 text-white fill-emerald-500 shrink-0" />
                          )}
                        </div>
                        <span className="flex items-center gap-1 text-[11px] font-semibold text-[#0c1f57]/60 shrink-0">
                          <Clock className="w-3 h-3" />
                          {req.timestamp}
                        </span>
                      </div>

                      <div className="space-y-0.5 mt-1 text-xs font-medium text-[#0c1f57]/75">
                        <div className="flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-[#0c1f57]/60 shrink-0" />
                          <span className="truncate">
                            {member.age} Yrs • {member.height}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#0c1f57]/60 shrink-0" />
                          <span className="truncate">
                            {member.city}, {member.state}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Briefcase className="w-3.5 h-3.5 text-[#0c1f57]/60 shrink-0" />
                          <span className="truncate">{member.profession}</span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      {tab === 'received' && (
                        <div
                          className="grid grid-cols-2 gap-2.5 mt-2.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            onClick={() => respondInterest(req.id, 'accepted')}
                            className="bg-sweet-btn text-white text-xs font-bold py-2 rounded-full shadow-md shadow-pink-500/20 flex items-center justify-center gap-1 active:scale-95 transition"
                          >
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                            <span>Accept</span>
                          </button>
                          <button
                            onClick={() => respondInterest(req.id, 'declined')}
                            className="bg-white text-[#0c1f57] border border-slate-200 text-xs font-bold py-2 rounded-full shadow-xs flex items-center justify-center gap-1 hover:bg-slate-50 active:scale-95 transition"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Decline</span>
                          </button>
                        </div>
                      )}

                      {tab === 'sent' && (
                        <div
                          className="flex items-center justify-between mt-2.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <span className="text-[11px] font-bold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full">
                            Awaiting Response
                          </span>
                          <button
                            onClick={() => withdrawInterest(req.id)}
                            className="text-xs font-bold text-rose-600 hover:underline"
                          >
                            Withdraw
                          </button>
                        </div>
                      )}

                      {tab === 'accepted' && (
                        <div
                          className="mt-2.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            onClick={() => navigate('chats')}
                            className="w-full bg-sweet-btn text-white text-xs font-bold py-2 rounded-full shadow flex items-center justify-center gap-1.5"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>Start Chat</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </main>

      <BottomNav />
    </div>
  );
};
