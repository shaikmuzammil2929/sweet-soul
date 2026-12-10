import React from 'react';
import { ArrowRight, Check, Heart, MessageCircle, Phone, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PHOTOS } from '../data/mockData';

export const InterestAcceptedModal: React.FC = () => {
  const {
    acceptedPopupMemberId,
    setAcceptedPopupMemberId,
    profiles,
    chats,
    navigate,
    showToast,
  } = useApp();

  if (!acceptedPopupMemberId) return null;

  const member =
    profiles.find((p) => p.id === acceptedPopupMemberId) ||
    profiles.find((p) => p.id === 'p-rohit') ||
    profiles[0];

  const handleStartChat = () => {
    const existingChat = chats.find((c) => c.profileId === member.id) || chats[0];
    setAcceptedPopupMemberId(null);
    navigate('chat-thread', { chatId: existingChat.id });
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0c1f57]/45 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-[355px] rounded-[32px] bg-gradient-to-b from-white via-[#fff5fb] to-[#fde5f3] p-6 shadow-2xl border border-white/80 text-center overflow-hidden">
        <button
          onClick={() => setAcceptedPopupMemberId(null)}
          aria-label="Close"
          className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-white shadow text-[#0c1f57] flex items-center justify-center hover:bg-pink-50"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Decorative floating hearts */}
        <Heart className="absolute top-14 left-5 w-5 h-5 text-[#ec0075]/60 -rotate-12" />
        <Heart className="absolute top-14 right-5 w-5 h-5 text-[#ec0075]/60 rotate-12" />

        {/* Overlapping Couple Photos + Checkmark */}
        <div className="relative flex items-center justify-center mt-2">
          <div className="w-22 h-22 rounded-full p-1 bg-white shadow-lg -mr-3 z-10">
            <img
              src={member.photos[0]}
              alt={member.name}
              className="w-full h-full rounded-full object-cover border-2 border-pink-200"
            />
          </div>
          <div className="w-22 h-22 rounded-full p-1 bg-white shadow-lg -ml-3">
            <img
              src={PHOTOS.anjali}
              alt="You"
              className="w-full h-full rounded-full object-cover border-2 border-pink-200"
            />
          </div>
          <div className="absolute -bottom-1 z-20 w-8 h-8 rounded-full bg-[#ec0075] text-white flex items-center justify-center shadow-md ring-2 ring-white">
            <Check className="w-4 h-4 stroke-[3]" />
          </div>
        </div>

        {/* Pink Ribbon Banner */}
        <div className="mt-4 bg-sweet-btn text-white font-extrabold text-lg py-2 px-6 rounded-xl shadow-md inline-block">
          Interest Accepted!
        </div>

        <p className="text-sm font-bold text-[#0c1f57] mt-3">
          <span className="font-extrabold">{member.name}</span> has accepted your interest.
        </p>
        <p className="text-xs font-medium text-[#0c1f57]/75 mt-1 leading-relaxed">
          You can now chat and get to know each other better!
        </p>

        {/* Chat Now | Voice Call */}
        <div className="grid grid-cols-2 gap-3 mt-4">
          <button
            onClick={handleStartChat}
            className="bg-white border border-pink-200 text-[#0c1f57] font-bold text-xs py-2.5 rounded-full shadow-xs flex items-center justify-center gap-1.5 hover:bg-pink-50"
          >
            <MessageCircle className="w-4 h-4 text-[#ec0075]" />
            <span>Chat Now</span>
          </button>
          <button
            onClick={() => showToast(`Voice call initiated with ${member.name}`)}
            className="bg-white border border-pink-200 text-[#0c1f57] font-bold text-xs py-2.5 rounded-full shadow-xs flex items-center justify-center gap-1.5 hover:bg-pink-50"
          >
            <Phone className="w-4 h-4 text-[#ec0075]" />
            <span>Voice Call</span>
          </button>
        </div>

        {/* Start Conversation CTA */}
        <button
          onClick={handleStartChat}
          className="mt-3.5 w-full bg-sweet-btn text-white font-bold text-sm py-3.5 rounded-full shadow-lg shadow-pink-500/30 flex items-center justify-center gap-2 active:scale-95 transition"
        >
          <span>Start Conversation</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
