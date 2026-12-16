import React, { useEffect, useState } from 'react';
import {
  Archive,
  BadgeCheck,
  Calendar,
  CheckCircle2,
  Clock,
  Crown,
  Heart,
  Lock,
  MessageCircle,
  Search,
  Send,
} from 'lucide-react';
import { BrandHeader } from '../components/BrandHeader';
import { formatRelativeTime, useApp } from '../context/AppContext';
import { api, getUserToken } from '../services/api';

export const ChatsScreen: React.FC = () => {
  const { chats, currentPlan, navigate, setAcceptedPopupMemberId } = useApp();
  const [tab, setTab] = useState<'all' | 'accepted' | 'archived'>('all');
  const [query, setQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 30000);
    return () => clearInterval(id);
  }, []);

  const visibleChats = chats.filter((c) => {
    if (tab === 'accepted' && !c.accepted) return false;
    if (tab === 'archived' && !c.archived) return false;
    if (tab === 'all' && c.archived) return false;
    if (query.trim() && !c.name.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="flex flex-col min-h-[100dvh] sm:min-h-[780px] bg-sweet-canvas">
      <BrandHeader
        leftAction="back"
        rightAction="search"
        onSearchClick={() => setShowSearch((s) => !s)}
      />

      <main className="flex-1 px-4 pb-24 space-y-3.5 overflow-y-auto">
        {/* Title Row (image copy 41.png) */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center gap-2">
            <MessageCircle className="w-6 h-6 text-[#ec0075]" />
            <h1 className="text-[22px] font-extrabold text-[#0c1f57]">Chats</h1>
            <Heart className="w-5 h-5 text-[#ec0075]/70" />
          </div>
          <p className="text-xs font-medium text-[#0c1f57]/70 mt-0.5">
            Connect, Chat &amp; Know Each Other Better
          </p>
        </div>

        {showSearch && (
          <div className="bg-white rounded-full px-4 py-2 shadow-sm border border-pink-200 flex items-center gap-2">
            <Search className="w-4 h-4 text-[#ec0075]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search conversations..."
              className="flex-1 text-sm font-medium text-[#0c1f57] focus:outline-none"
            />
          </div>
        )}

        {/* 3 Pill Tabs: All | Accepted | Archived */}
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { id: 'all', label: 'All', icon: MessageCircle },
              { id: 'accepted', label: 'Accepted', icon: CheckCircle2 },
              { id: 'archived', label: 'Archived', icon: Archive },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => {
                  setTab(t.id);
                  if (t.id === 'accepted') {
                    setAcceptedPopupMemberId('p-rohit');
                  }
                }}
                className={`py-2.5 px-3 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 border transition ${
                  tab === t.id
                    ? 'bg-sweet-btn text-white border-transparent shadow-md'
                    : 'bg-white text-[#0c1f57] border-pink-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Chat List */}
        <div className="space-y-2.5">
          {visibleChats.map((chat) => {
            const isLocked = chat.minPlan !== 'free' && currentPlan === 'free';

            return (
              <div
                key={chat.id}
                onClick={() => {
                  if (isLocked) navigate('subscriptions');
                  else navigate('chat-thread', { chatId: chat.id });
                }}
                className="bg-white/95 rounded-2xl p-3 shadow-[0_4px_14px_rgba(12,31,87,0.05)] border border-white flex items-center gap-3 cursor-pointer active:scale-[0.99] transition"
              >
                <div className="relative w-14 h-14 rounded-full p-0.5 bg-gradient-to-tr from-[#ec0075] to-pink-200 shrink-0">
                  <img
                    src={chat.avatar}
                    alt={chat.name}
                    className={`w-full h-full rounded-full object-cover ${isLocked ? 'blur-[4px]' : ''}`}
                  />
                  {isLocked ? (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Lock className="w-5 h-5 text-white drop-shadow" />
                    </div>
                  ) : (
                    <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <h3 className="text-[15px] font-extrabold text-[#0c1f57] truncate">{chat.name}</h3>
                      {chat.verified && <BadgeCheck className="w-4 h-4 text-white fill-emerald-500 shrink-0" />}
                      {isLocked && <Lock className="w-4 h-4 text-[#ec0075] shrink-0" />}
                    </div>
                    {!isLocked && (
                      <span className="px-2 py-0.5 rounded-full bg-pink-50 text-[#ec0075] text-[10px] font-bold flex items-center gap-1 shrink-0">
                        {chat.time.includes('Jan') ? <Calendar className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                        {formatRelativeTime(chat.lastMessageAt, chat.time)}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 mt-1">
                    <p className="text-xs font-medium text-[#0c1f57]/70 line-clamp-2 leading-snug">
                      {isLocked ? 'Chat is available from Silver plan and above.' : chat.lastMessage}
                    </p>

                    {isLocked ? (
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); navigate('subscriptions'); }}
                        className="bg-gradient-to-r from-[#6d28d9] to-[#ec0075] text-white text-xs font-bold px-3 py-1.5 rounded-full shadow flex items-center gap-1 shrink-0"
                      >
                        <Crown className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
                        <span>Upgrade</span>
                      </button>
                    ) : (
                      chat.unread > 0 && (
                        <span className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-[#ec0075] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                          {chat.unread}
                        </span>
                      )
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

export const ChatThreadScreen: React.FC = () => {
  const { chats, selectedChatId, sendMessage } = useApp();
  const [draft, setDraft] = useState('');
  const [, setTick] = useState(0);
  const [liveMessages, setLiveMessages] = useState<any[] | null>(null);
  const [peerInfo, setPeerInfo] = useState<{ online: boolean; lastSeenAt: number | null; name?: string } | null>(null);
  const [hasMore, setHasMore] = useState(false);

  const chat = chats.find((c) => c.id === selectedChatId) || chats[0];

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 30000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!chat?.profileId || !getUserToken()) {
      setLiveMessages(null);
      return;
    }

    let cancelled = false;
    const fetchThread = async () => {
      try {
        const res = await api.getChatMessages(chat.profileId);
        if (cancelled) return;
        if (res?.peer) setPeerInfo(res.peer);
        if (Array.isArray(res?.messages) && res.messages.length > 0) {
          setLiveMessages(
            res.messages.map((m: any) => ({
              id: m.id,
              senderId: m.senderId,
              senderName: m.senderName,
              text: m.text,
              timestampMs: m.createdAt,
              readAt: m.readAt,
              time: new Date(m.createdAt).toLocaleTimeString('en-IN', {
                hour: '2-digit',
                minute: '2-digit',
              }),
            }))
          );
          setHasMore(Boolean(res.hasMore));
        }
      } catch {
        // fallback to local thread
      }
    };

    fetchThread();
    const pollId = setInterval(fetchThread, 4000);
    return () => {
      cancelled = true;
      clearInterval(pollId);
    };
  }, [chat?.profileId]);

  const handleLoadOlder = async () => {
    if (!liveMessages?.length || !chat?.profileId || !getUserToken()) return;
    const oldest = liveMessages[0]?.timestampMs;
    if (!oldest) return;
    const res = await api.getChatMessages(chat.profileId, oldest);
    if (Array.isArray(res?.messages) && res.messages.length > 0) {
      const older = res.messages.map((m: any) => ({
        id: m.id,
        senderId: m.senderId,
        senderName: m.senderName,
        text: m.text,
        timestampMs: m.createdAt,
        readAt: m.readAt,
        time: new Date(m.createdAt).toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      }));
      setLiveMessages((prev) => [...older, ...(prev || [])]);
      setHasMore(Boolean(res.hasMore));
    } else {
      setHasMore(false);
    }
  };

  const displayedMessages = liveMessages !== null ? liveMessages : chat.messages;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    const txt = draft.trim();
    const now = Date.now();
    if (liveMessages !== null) {
      setLiveMessages((prev) => [
        ...(prev || []),
        {
          id: `local-${now}`,
          senderId: 'me',
          senderName: 'You',
          text: txt,
          timestampMs: now,
          time: new Date(now).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }
    sendMessage(chat.id, txt);
    setDraft('');
  };

  const presenceText = peerInfo
    ? peerInfo.online
      ? 'Online • Active now'
      : peerInfo.lastSeenAt
      ? `Last seen ${formatRelativeTime(peerInfo.lastSeenAt)}`
      : 'Offline'
    : 'Online • Mutual Match';

  return (
    <div className="flex flex-col min-h-[100dvh] sm:min-h-[780px] bg-sweet-canvas">
      <BrandHeader leftAction="back" />

      <div className="px-4 py-2 bg-white/80 backdrop-blur-sm border-b border-pink-100 flex items-center gap-3">
        <div className="relative">
          <img src={chat.avatar} alt={chat.name} className="w-10 h-10 rounded-full object-cover border border-pink-200" />
          <span
            className={`absolute bottom-0 right-0 w-3 h-3 rounded-full ring-2 ring-white ${
              peerInfo ? (peerInfo.online ? 'bg-emerald-500' : 'bg-slate-400') : 'bg-emerald-500'
            }`}
          />
        </div>
        <div>
          <div className="flex items-center gap-1">
            <h2 className="text-sm font-extrabold text-[#0c1f57]">{peerInfo?.name || chat.name}</h2>
            {chat.verified && <BadgeCheck className="w-4 h-4 text-white fill-emerald-500" />}
          </div>
          <p className={`text-[11px] font-semibold ${peerInfo && !peerInfo.online ? 'text-slate-500' : 'text-emerald-600'}`}>
            {presenceText}
          </p>
        </div>
      </div>

      <div className="flex-1 p-4 space-y-3 overflow-y-auto">
        {hasMore && (
          <button
            type="button"
            onClick={handleLoadOlder}
            className="mx-auto block text-[11px] font-bold text-[#ec0075] bg-pink-50 px-3 py-1 rounded-full border border-pink-200"
          >
            Load older messages
          </button>
        )}
        {displayedMessages.map((m) => {
          const isMe = m.senderId === 'me';
          return (
            <div key={m.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[78%] rounded-2xl px-3.5 py-2.5 text-xs font-medium shadow-xs ${isMe ? 'bg-sweet-btn text-white rounded-br-sm' : 'bg-white text-[#0c1f57] border border-pink-100 rounded-bl-sm'}`}>
                {!isMe && (
                  <p className="text-[10px] font-extrabold text-[#ec0075] mb-0.5">
                    {m.senderName || chat.name}
                  </p>
                )}
                <p className="leading-relaxed">{m.text}</p>
                <span className={`block text-[10px] mt-1 ${isMe ? 'text-white/75 text-right' : 'text-[#0c1f57]/50'}`}>
                  {m.timestampMs ? `${formatRelativeTime(m.timestampMs, m.time)} • ${m.time}` : m.time}
                  {isMe && (m.readAt ? ' ✓✓' : ' ✓')}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <form onSubmit={handleSend} className="p-3 pb-24 bg-white border-t border-pink-100 flex items-center gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Write a respectful message..."
          className="flex-1 bg-slate-50 border border-slate-200 rounded-full px-4 py-2.5 text-sm font-medium text-[#0c1f57] focus:outline-none focus:border-[#ec0075]"
        />
        <button type="submit" className="w-10 h-10 rounded-full bg-sweet-btn text-white flex items-center justify-center shadow-md">
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
