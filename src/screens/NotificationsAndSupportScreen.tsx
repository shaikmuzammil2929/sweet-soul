import React, { useState } from 'react';
import {
  Bell,
  CheckCircle2,
  Crown,
  FileText,
  Heart,
  HelpCircle,
  Home,
  LogOut,
  MessageCircle,
  Send,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { BrandHeader } from '../components/BrandHeader';
import { useApp } from '../context/AppContext';

export const NotificationsScreen: React.FC = () => {
  const { notifications, markAllNotificationsRead, deleteNotification } = useApp();

  return (
    <div className="flex flex-col min-h-[100dvh] sm:min-h-[780px] bg-sweet-canvas">
      <BrandHeader leftAction="back" />
      <main className="flex-1 px-4 pb-24 space-y-3 overflow-y-auto">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-extrabold text-[#0c1f57]">Notifications</h1>
          {notifications.length > 0 && (
            <button
              onClick={markAllNotificationsRead}
              className="text-xs font-bold text-[#ec0075] hover:underline"
            >
              Mark all read
            </button>
          )}
        </div>

        <div className="space-y-2.5">
          {notifications.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 text-center shadow-sm border border-pink-100">
              <div className="w-12 h-12 rounded-full bg-pink-50 text-[#ec0075] flex items-center justify-center mx-auto mb-2.5">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <p className="text-sm font-extrabold text-[#0c1f57]">All caught up!</p>
              <p className="text-xs font-medium text-[#0c1f57]/60 mt-1">No new notifications right now.</p>
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className={`bg-white rounded-2xl p-3.5 shadow-sm border flex items-start gap-3 ${
                  n.read ? 'border-slate-100' : 'border-pink-200 bg-pink-50/30'
                }`}
              >
                <div className="w-9 h-9 rounded-full bg-pink-100 text-[#ec0075] flex items-center justify-center shrink-0">
                  <Bell className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-extrabold text-[#0c1f57] truncate">{n.title}</h3>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[10px] font-semibold text-slate-400">{n.time}</span>
                      <button
                        type="button"
                        onClick={() => deleteNotification(n.id)}
                        aria-label="Delete notification"
                        className="w-5 h-5 rounded-full hover:bg-pink-100 text-slate-400 hover:text-[#ec0075] flex items-center justify-center"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-[#0c1f57]/75 mt-0.5">{n.message}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
};

export const SupportScreen: React.FC = () => {
  const { tickets, createTicket, platformSettings } = useApp();
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('Subscription & Billing');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    createTicket(subject, category, message);
    setSubject('');
    setMessage('');
  };

  const cleanPhone = (platformSettings.contact_number || '81215 89725').replace(/\D/g, '');
  const waPhone = cleanPhone.startsWith('91') ? cleanPhone : `91${cleanPhone}`;

  return (
    <div className="flex flex-col min-h-[100dvh] sm:min-h-[780px] bg-sweet-canvas">
      <BrandHeader leftAction="back" />
      <main className="flex-1 px-4 pb-24 space-y-4 overflow-y-auto max-w-3xl w-full mx-auto">
        <h1 className="text-xl font-extrabold text-center text-[#0c1f57]">Help &amp; Support</h1>

        {/* Official Helpline & Contact */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-pink-100 space-y-2.5">
          <h2 className="text-sm font-extrabold text-[#0c1f57]">Official Sweet Souls Helpline</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-bold">
            <a
              href={`tel:+${waPhone}`}
              className="px-3 py-2.5 rounded-xl bg-pink-50 border border-pink-200 text-[#ec0075] flex items-center justify-center gap-1.5 hover:bg-pink-100"
            >
              📞 Call {platformSettings.contact_number}
            </a>
            <a
              href={`https://wa.me/${waPhone}`}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center gap-1.5 hover:bg-emerald-100"
            >
              💬 WhatsApp Support
            </a>
            <a
              href={`mailto:${platformSettings.support_email}`}
              className="px-3 py-2.5 rounded-xl bg-blue-50 border border-blue-200 text-[#0a4bb5] flex items-center justify-center gap-1.5 hover:bg-blue-100 truncate"
            >
              ✉️ {platformSettings.support_email}
            </a>
          </div>
          {platformSettings.contact_address && (
            <p className="text-[11px] font-semibold text-slate-500 text-center">
              Office Address: {platformSettings.contact_address}
            </p>
          )}
        </div>

        {/* Raise a Ticket */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl p-4 shadow-sm border border-pink-100 space-y-3"
        >
          <h2 className="text-sm font-extrabold text-[#0c1f57]">Raise a Query / Ticket</h2>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-[#0c1f57]"
          >
            <option>Subscription & Billing</option>
            <option>Profile & Verification</option>
            <option>Report Misuse</option>
            <option>Technical Issue</option>
          </select>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Subject"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
          />
          <textarea
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe your issue..."
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold resize-none"
          />
          <button
            type="submit"
            className="w-full bg-sweet-btn text-white font-bold text-xs py-2.5 rounded-full flex items-center justify-center gap-1.5 shadow"
          >
            <Send className="w-3.5 h-3.5" /> Submit Ticket
          </button>
        </form>

        {/* Recent Tickets */}
        <div className="space-y-2">
          <h2 className="text-sm font-extrabold text-[#0c1f57]">Your Tickets</h2>
          {tickets.map((t) => (
            <div key={t.id} className="bg-white rounded-2xl p-3.5 border border-pink-100 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#0c1f57]">
                  {t.id}: {t.subject}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                  {t.status}
                </span>
              </div>
              <p className="text-xs text-[#0c1f57]/75">{t.message}</p>
              {t.reply && (
                <p className="text-[11px] bg-pink-50/60 p-2 rounded-xl text-[#0c1f57] font-medium">
                  <span className="font-bold text-[#ec0075]">Support:</span> {t.reply}
                </p>
              )}
            </div>
          ))}
        </div>

        {/* FAQs */}
        <div className="bg-white rounded-2xl p-4 border border-pink-100 space-y-2">
          <h2 className="text-sm font-extrabold text-[#0c1f57]">Frequently Asked Questions</h2>
          <div className="text-xs space-y-2 text-[#0c1f57]/80">
            <div>
              <p className="font-bold text-[#0c1f57]">How do I verify my profile?</p>
              <p>Upload a government ID in Onboarding Step 5 or My Profile for a green verified badge.</p>
            </div>
            <div>
              <p className="font-bold text-[#0c1f57]">When is chat unlocked?</p>
              <p>In-app chat is available for mutually accepted interests from Silver plan and above.</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export const StaticPageScreen: React.FC = () => {
  const { staticSlug, sections } = useApp();

  const aboutSec = sections.static_about?.fields || {};
  const termsSec = sections.static_terms?.fields || {};

  const contentMap: Record<string, { title: string; body: string[] }> = {
    about: {
      title: aboutSec.heading || 'About Sweet Souls Matrimony',
      body: [
        aboutSec.body ||
          'Sweet Souls Matrimony is a trusted matchmaking platform designed to help individuals and families find compatible life partners with dignity, privacy, and verified profiles.',
        'Every profile undergoes verification checks, and our smart preference matching ensures meaningful connections.',
      ],
    },
    stories: {
      title: 'Success Stories',
      body: [
        'Karthik & Divya (Chennai) — "We connected on Sweet Souls Matrimony in October and our families met within two weeks. Thank you for making our journey effortless!"',
        'Rohan & Sneha (Bengaluru) — "The verified badges and detailed family sections gave our parents complete confidence."',
      ],
    },
    terms: {
      title: 'Terms & Conditions',
      body: [
        termsSec.termsText ||
          '1. Members must be 18+ (female) or 21+ (male) and legally eligible for marriage. Subscription plans are valid for the selected duration with defined profile and contact view quotas.',
      ],
    },
    privacy: {
      title: 'Privacy Policy',
      body: [
        termsSec.privacyText ||
          'Your personal details, photos, and contact numbers are protected with strict role-based and subscription-based access controls.',
      ],
    },
    refund: {
      title: 'Refund Policy',
      body: [
        termsSec.refundText ||
          'Subscription fees are non-refundable once contact views or chat benefits have been utilized. Duplicate transactions are refunded within 5–7 business days.',
      ],
    },
  };

  const doc = contentMap[staticSlug] || contentMap.about;

  return (
    <div className="flex flex-col min-h-[100dvh] sm:min-h-[780px] bg-sweet-canvas">
      <BrandHeader leftAction="back" />
      <main className="flex-1 px-4 pb-24 space-y-4 overflow-y-auto">
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-pink-100 space-y-3">
          <h1 className="text-xl font-extrabold text-[#0c1f57]">{doc.title}</h1>
          {doc.body.map((p, idx) => (
            <p key={idx} className="text-xs sm:text-sm text-[#0c1f57]/80 leading-relaxed">
              {p}
            </p>
          ))}
        </div>
      </main>
    </div>
  );
};

export const SideDrawer: React.FC = () => {
  const { drawerOpen, setDrawerOpen, navigate, logoutUser } = useApp();
  if (!drawerOpen) return null;

  const links = [
    { label: 'Home Dashboard', icon: Home, action: () => navigate('home') },
    { label: 'Search Matches', icon: Sparkles, action: () => navigate('matches') },
    { label: 'Interests', icon: Heart, action: () => navigate('interests') },
    { label: 'Messages / Chat', icon: MessageCircle, action: () => navigate('chats') },
    { label: 'Subscription Plans', icon: Crown, action: () => navigate('subscriptions') },
    { label: 'My Profile & Privacy', icon: User, action: () => navigate('my-profile') },
    { label: 'Help & Support', icon: HelpCircle, action: () => navigate('support') },
    { label: 'Success Stories', icon: CheckCircle2, action: () => navigate('static-page', { staticSlug: 'stories' }) },
    { label: 'About & Policies', icon: FileText, action: () => navigate('static-page', { staticSlug: 'about' }) },
  ];

  return (
    <div className="fixed inset-0 z-50 flex">
      <div
        onClick={() => setDrawerOpen(false)}
        className="flex-1 bg-black/40 backdrop-blur-xs"
      />
      <aside className="w-72 bg-white h-full shadow-2xl flex flex-col justify-between p-5 overflow-y-auto">
        <div>
          <div className="flex items-center justify-between pb-4 border-b border-pink-100">
            <img src="/assets/logo.png" alt="Sweet Souls" className="h-9 w-auto object-contain" />
            <button onClick={() => setDrawerOpen(false)} className="p-1.5 rounded-full hover:bg-slate-100">
              <X className="w-5 h-5 text-[#0c1f57]" />
            </button>
          </div>

          <div className="mt-4 space-y-1">
            {links.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  onClick={item.action}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-[#0c1f57] hover:bg-pink-50 hover:text-[#ec0075] transition text-left"
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <button
          onClick={logoutUser}
          className="mt-6 w-full flex items-center justify-center gap-2 py-2.5 rounded-full bg-rose-50 text-rose-600 text-sm font-bold"
        >
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </aside>
    </div>
  );
};
