import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Bell,
  CheckCircle2,
  Clock,
  Crown,
  FileText,
  Heart,
  HelpCircle,
  Home,
  Loader2,
  LogOut,
  MessageCircle,
  Paperclip,
  Plus,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { BrandHeader } from '../components/BrandHeader';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';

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
  const { platformSettings, currentUser, showToast, isAuthenticated, navigate } = useApp();
  const [activeTab, setActiveTab] = useState<'complaints' | 'raise' | 'faq'>('complaints');
  const [complaints, setComplaints] = useState<any[]>([]);
  const [unreadSupportCount, setUnreadSupportCount] = useState(0);
  const [loadingList, setLoadingList] = useState(false);

  // Raise complaint form
  const [category, setCategory] = useState('Subscription & Billing');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [orderId, setOrderId] = useState('');
  const [contactInfo, setContactInfo] = useState(currentUser?.phone || '');
  const [files, setFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedId, setConfirmedId] = useState<string | null>(null);

  // Selected complaint thread + live chat
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [threadData, setThreadData] = useState<{ complaint: any; messages: any[]; attachments: any[]; history: any[] } | null>(null);
  const [chatText, setChatText] = useState('');
  const [chatAttachment, setChatAttachment] = useState<File | null>(null);
  const [sendingMsg, setSendingMsg] = useState(false);
  const [reopenReason, setReopenReason] = useState('');
  const [showReopenBox, setShowReopenBox] = useState(false);

  const loadComplaints = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await api.getMyComplaints();
      setComplaints(res.complaints || []);
      setUnreadSupportCount((res.notifications || []).length);
    } catch {
      // ignore
    }
  }, [isAuthenticated]);

  const loadThread = useCallback(async (id: string) => {
    try {
      const res = await api.getComplaintThread(id);
      setThreadData(res);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    setLoadingList(true);
    loadComplaints().finally(() => setLoadingList(false));
    const t = setInterval(() => {
      loadComplaints();
      if (selectedId) loadThread(selectedId);
    }, 4000);
    return () => clearInterval(t);
  }, [loadComplaints, loadThread, selectedId]);

  const handleRaiseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('Please log in to submit a complaint.');
      navigate('auth');
      return;
    }
    if (!subject.trim() || !message.trim()) {
      showToast('Subject and detailed description are required.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.raiseComplaint({
        category,
        subject: subject.trim(),
        message: message.trim(),
        orderId: orderId.trim(),
        contactInfo: contactInfo.trim(),
        files,
      });
      setConfirmedId(res.complaint.id);
      setSubject('');
      setMessage('');
      setOrderId('');
      setFiles([]);
      await loadComplaints();
      setActiveTab('complaints');
      showToast(`Complaint ${res.complaint.id} submitted!`);
    } catch (err: any) {
      showToast(err.message || 'Failed to submit complaint');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId || (!chatText.trim() && !chatAttachment)) return;
    setSendingMsg(true);
    try {
      await api.sendComplaintMessage(selectedId, chatText.trim(), chatAttachment);
      setChatText('');
      setChatAttachment(null);
      await loadThread(selectedId);
      await loadComplaints();
    } catch (err: any) {
      showToast(err.message || 'Failed to send message');
    } finally {
      setSendingMsg(false);
    }
  };

  const handleReopen = async () => {
    if (!selectedId || !reopenReason.trim()) {
      showToast('Please enter a reason to reopen this complaint');
      return;
    }
    try {
      await api.reopenComplaint(selectedId, reopenReason.trim());
      setReopenReason('');
      setShowReopenBox(false);
      await loadThread(selectedId);
      await loadComplaints();
      showToast('Complaint reopened! Support team has been notified.');
    } catch (err: any) {
      showToast(err.message || 'Unable to reopen complaint');
    }
  };

  const statusBadge = (s: string) => {
    if (s === 'Resolved' || s === 'Closed') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (s === 'In Progress' || s === 'Under Review') return 'bg-blue-50 text-[#0a4bb5] border-blue-200';
    if (s === 'Waiting for Customer Response') return 'bg-amber-50 text-amber-800 border-amber-200';
    if (s === 'Reopened') return 'bg-rose-50 text-rose-700 border-rose-200';
    return 'bg-pink-50 text-[#ec0075] border-pink-200';
  };

  const cleanPhone = (platformSettings.contact_number || '7989133869').replace(/\D/g, '');
  const waPhone = cleanPhone.startsWith('91') ? cleanPhone : `91${cleanPhone}`;

  return (
    <div className="flex flex-col min-h-[100dvh] sm:min-h-[780px] bg-sweet-canvas">
      <BrandHeader leftAction="back" />
      <main className="flex-1 px-4 pb-24 space-y-4 overflow-y-auto max-w-4xl w-full mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div>
            <h1 className="text-xl font-extrabold text-[#0c1f57]">Customer Support &amp; Complaints</h1>
            <p className="text-xs text-[#0c1f57]/70">Raise complaints, track status &amp; chat live with Sweet Souls Support.</p>
          </div>
          {unreadSupportCount > 0 && (
            <button
              type="button"
              onClick={() => api.markSupportNotificationsRead().then(() => setUnreadSupportCount(0))}
              className="px-3 py-1 rounded-full bg-[#ec0075] text-white text-[11px] font-extrabold shadow"
            >
              {unreadSupportCount} New Update{unreadSupportCount > 1 ? 's' : ''} • Clear
            </button>
          )}
        </div>

        {/* Official Helpline & Contact */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-pink-100 space-y-2.5">
          <h2 className="text-sm font-extrabold text-[#0c1f57]">Contact Customer Support</h2>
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
        </div>

        {confirmedId && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 flex items-center justify-between gap-2 text-xs font-bold text-emerald-800">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              Complaint <strong>{confirmedId}</strong> submitted! Status: <strong>Submitted</strong>.
            </span>
            <button type="button" onClick={() => setConfirmedId(null)}><X className="w-4 h-4" /></button>
          </div>
        )}

        {/* Tabs: My Complaints / Raise a Complaint / FAQs */}
        <div className="grid grid-cols-3 gap-2 bg-white p-1.5 rounded-2xl border border-pink-100 text-xs font-extrabold">
          <button
            type="button"
            onClick={() => setActiveTab('complaints')}
            className={`py-2 rounded-xl transition ${activeTab === 'complaints' ? 'bg-sweet-btn text-white shadow' : 'text-[#0c1f57]'}`}
          >
            My Complaints ({complaints.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('raise')}
            className={`py-2 rounded-xl transition flex items-center justify-center gap-1 ${activeTab === 'raise' ? 'bg-sweet-btn text-white shadow' : 'text-[#0c1f57]'}`}
          >
            <Plus className="w-3.5 h-3.5" /> Raise Complaint
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('faq')}
            className={`py-2 rounded-xl transition ${activeTab === 'faq' ? 'bg-sweet-btn text-white shadow' : 'text-[#0c1f57]'}`}
          >
            Help &amp; FAQs
          </button>
        </div>

        {/* TAB 1: MY COMPLAINTS */}
        {activeTab === 'complaints' && (
          <div className="space-y-3">
            {loadingList ? (
              <div className="bg-white rounded-2xl p-8 text-center text-xs font-bold text-slate-400">
                Loading your complaints...
              </div>
            ) : complaints.length === 0 ? (
              <div className="bg-white rounded-2xl p-6 text-center border border-pink-100 space-y-3">
                <AlertCircle className="w-8 h-8 text-[#ec0075] mx-auto" />
                <p className="text-sm font-extrabold text-[#0c1f57]">No complaints submitted yet</p>
                <p className="text-xs text-slate-500">Have an issue with payments, profile, or chat? Raise a complaint and chat directly with our team.</p>
                <button
                  type="button"
                  onClick={() => setActiveTab('raise')}
                  className="bg-sweet-btn text-white text-xs font-bold px-5 py-2.5 rounded-full shadow"
                >
                  + Raise a Complaint
                </button>
              </div>
            ) : (
              complaints.map((c) => (
                <div key={c.id} className="bg-white rounded-2xl p-4 border border-pink-100 shadow-xs space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-extrabold text-[#ec0075]">{c.id} • {c.category}</span>
                      <h3 className="text-sm font-extrabold text-[#0c1f57]">{c.subject}</h3>
                    </div>
                    <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full border ${statusBadge(c.status)}`}>
                      {c.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#0c1f57]/75 line-clamp-2">{c.message}</p>
                  {c.reply && (
                    <div className="text-[11px] bg-pink-50/70 p-2.5 rounded-xl text-[#0c1f57] border border-pink-100">
                      <span className="font-extrabold text-[#ec0075]">Admin Response:</span> {c.reply}
                    </div>
                  )}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100 text-[10px] text-slate-500">
                    <span>Submitted: {c.created_at} • Updated: {c.updated_at || c.created_at}</span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedId(c.id);
                          loadThread(c.id);
                        }}
                        className="px-3 py-1.5 rounded-full bg-sweet-btn text-white font-bold text-[11px] flex items-center gap-1 shadow-xs"
                      >
                        <MessageCircle className="w-3.5 h-3.5" /> View Details &amp; Chat
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 2: RAISE A COMPLAINT */}
        {activeTab === 'raise' && (
          <form
            onSubmit={handleRaiseSubmit}
            className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-pink-100 space-y-3 text-xs"
          >
            <h2 className="text-sm font-extrabold text-[#0c1f57]">Raise a New Complaint</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-[#0c1f57]/75">Complaint Category *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1 w-full px-3 py-2.5 rounded-xl border border-slate-200 font-bold text-[#0c1f57]"
                >
                  <option>Subscription &amp; Billing</option>
                  <option>Payment / Razorpay Issue</option>
                  <option>Profile &amp; Verification</option>
                  <option>Fake Profile / Misuse</option>
                  <option>Chat &amp; Messaging</option>
                  <option>Technical Issue</option>
                  <option>Other</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-[#0c1f57]/75">Related Order / Payment ID (Optional)</label>
                <input
                  value={orderId}
                  onChange={(e) => setOrderId(e.target.value)}
                  placeholder="e.g. order_xxx or txn-xxx"
                  className="mt-1 w-full px-3 py-2.5 rounded-xl border border-slate-200 font-semibold"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-[#0c1f57]/75">Subject *</label>
                <input
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Brief summary of your issue"
                  className="mt-1 w-full px-3 py-2.5 rounded-xl border border-slate-200 font-semibold"
                />
              </div>
              <div>
                <label className="font-bold text-[#0c1f57]/75">Contact Phone / Email</label>
                <input
                  value={contactInfo}
                  onChange={(e) => setContactInfo(e.target.value)}
                  placeholder="Phone or email for callback"
                  className="mt-1 w-full px-3 py-2.5 rounded-xl border border-slate-200 font-semibold"
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-[#0c1f57]/75">Detailed Description *</label>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Explain your issue in detail..."
                className="mt-1 w-full px-3 py-2.5 rounded-xl border border-slate-200 font-semibold resize-none"
              />
            </div>

            <div>
              <label className="font-bold text-[#0c1f57]/75 block mb-1">Upload Screenshots / Images (Optional, max 4)</label>
              <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-dashed border-pink-300 bg-pink-50/40 text-[#ec0075] font-bold cursor-pointer">
                <Paperclip className="w-3.5 h-3.5" />
                <span>{files.length > 0 ? `${files.length} file(s) selected` : 'Attach Screenshots'}</span>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  multiple
                  className="hidden"
                  onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, 4))}
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-sweet-btn text-white font-extrabold text-xs py-3 rounded-full flex items-center justify-center gap-1.5 shadow-lg"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              <span>{submitting ? 'Submitting Complaint...' : 'Submit Complaint'}</span>
            </button>
          </form>
        )}

        {/* TAB 3: FAQs */}
        {activeTab === 'faq' && (
          <div className="bg-white rounded-2xl p-4 border border-pink-100 space-y-3 text-xs text-[#0c1f57]/80">
            <h2 className="text-sm font-extrabold text-[#0c1f57]">Frequently Asked Questions</h2>
            <div>
              <p className="font-bold text-[#0c1f57]">How do I verify my profile?</p>
              <p>Upload a government ID in Onboarding or My Profile → Upload Your ID Proof for a green verified badge.</p>
            </div>
            <div>
              <p className="font-bold text-[#0c1f57]">How long does complaint resolution take?</p>
              <p>Our support team reviews every complaint immediately and replies inside your live Complaint Chat.</p>
            </div>
            <div>
              <p className="font-bold text-[#0c1f57]">Can I reopen a resolved complaint?</p>
              <p>Yes! Open your complaint and click Reopen Complaint with your reason to continue the same chat thread.</p>
            </div>
          </div>
        )}
      </main>

      {/* LIVE COMPLAINT CHAT & DETAILS MODAL */}
      {selectedId && threadData && (
        <div className="fixed inset-0 z-50 bg-[#0c1f57]/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full max-w-2xl h-[90dvh] sm:h-[82vh] rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden shadow-2xl">
            <div className="bg-sweet-header text-white px-4 py-3 flex items-center justify-between gap-2 shrink-0">
              <div className="min-w-0">
                <div className="text-[11px] font-bold text-pink-200">{threadData.complaint.id} • {threadData.complaint.category}</div>
                <h3 className="text-sm font-extrabold truncate">{threadData.complaint.subject}</h3>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="px-2.5 py-0.5 rounded-full bg-white text-[#0c1f57] text-[10px] font-extrabold">
                  {threadData.complaint.status}
                </span>
                <button type="button" onClick={() => { setSelectedId(null); setThreadData(null); }} className="p-1 rounded-full hover:bg-white/20">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Status History Bar */}
            {threadData.history?.length > 0 && (
              <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 flex gap-2 overflow-x-auto no-scrollbar text-[10px]">
                {threadData.history.map((h: any) => (
                  <span key={h.id} className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600 whitespace-nowrap font-semibold">
                    <Clock className="w-2.5 h-2.5 inline mr-1 text-[#ec0075]" />
                    {h.new_status} ({h.created_at})
                  </span>
                ))}
              </div>
            )}

            {/* Live Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2.5 bg-sweet-canvas">
              {threadData.messages.map((m: any) => {
                const isMe = m.sender_role === 'customer';
                return (
                  <div key={m.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                    <span className="text-[10px] font-bold text-slate-500 mb-0.5 px-1">
                      {isMe ? 'You' : 'Sweet Souls Support'} • {m.created_at}
                    </span>
                    <div className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-xs shadow-xs ${
                      isMe ? 'bg-sweet-btn text-white rounded-br-xs' : 'bg-white text-[#0c1f57] border border-pink-100 rounded-bl-xs'
                    }`}>
                      {m.attachment_url && (
                        <a href={m.attachment_url} target="_blank" rel="noreferrer" className="block mb-1.5">
                          <img src={m.attachment_url} alt="Attachment" className="max-h-40 rounded-xl object-cover" />
                        </a>
                      )}
                      <p className="whitespace-pre-wrap">{m.message}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Reopen Box if Resolved / Closed */}
            {(threadData.complaint.status === 'Resolved' || threadData.complaint.status === 'Closed') && (
              <div className="px-4 py-2.5 bg-amber-50 border-t border-amber-200 space-y-2">
                {!showReopenBox ? (
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-amber-900">Not satisfied with the resolution?</span>
                    <button
                      type="button"
                      onClick={() => setShowReopenBox(true)}
                      className="px-3 py-1 rounded-full bg-rose-600 text-white font-bold flex items-center gap-1"
                    >
                      <RefreshCw className="w-3 h-3" /> Reopen Complaint
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2 text-xs">
                    <input
                      value={reopenReason}
                      onChange={(e) => setReopenReason(e.target.value)}
                      placeholder="Enter reason to reopen..."
                      className="flex-1 px-3 py-1.5 rounded-xl border border-amber-300 bg-white font-semibold"
                    />
                    <button type="button" onClick={handleReopen} className="px-3 py-1.5 rounded-xl bg-rose-600 text-white font-bold">
                      Confirm Reopen
                    </button>
                    <button type="button" onClick={() => setShowReopenBox(false)} className="px-2 py-1.5 rounded-xl bg-slate-200 font-bold">
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Chat Input */}
            <form onSubmit={handleSendChat} className="p-3 bg-white border-t border-pink-100 flex items-center gap-2 shrink-0">
              <label className="p-2 rounded-full bg-pink-50 text-[#ec0075] cursor-pointer shrink-0" title="Attach screenshot">
                <Paperclip className="w-4 h-4" />
                <input type="file" accept="image/*,.pdf" className="hidden" onChange={(e) => setChatAttachment(e.target.files?.[0] || null)} />
              </label>
              <input
                value={chatText}
                onChange={(e) => setChatText(e.target.value)}
                placeholder={chatAttachment ? `Attached: ${chatAttachment.name}` : 'Type your message to Support...'}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-full px-4 py-2 text-xs font-semibold focus:outline-none focus:border-[#ec0075]"
              />
              <button
                type="submit"
                disabled={sendingMsg}
                className="px-4 py-2 rounded-full bg-sweet-btn text-white text-xs font-bold flex items-center gap-1 shadow shrink-0"
              >
                {sendingMsg ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                Send
              </button>
            </form>
          </div>
        </div>
      )}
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
          'Sweet Souls Matrimony (operated by Sweet Souls Matrimony Services, Hyderabad, Telangana – 500001, India) is a 24x7 online matrimonial platform dedicated to helping individuals and families find compatible life partners with dignity and privacy.',
        'Service Areas & Communities: We serve brides and grooms across Telangana, Andhra Pradesh, major Indian cities, and global NRI communities across Telugu, Hindu, Muslim, Christian, and all Indian backgrounds.',
        'Profile Verification Process: Every registrant verifies their email or mobile number via OTP and confirms 18+ eligibility. Submitting a government ID proof (Aadhaar, PAN, Driving Licence, Passport, or Voter ID) is optional—only profiles whose ID proof is manually reviewed and approved by our admin team receive the Verified badge. ID proofs are stored privately and never displayed publicly.',
        'Business & Grievance Contact: Sweet Souls Matrimony Services, Hyderabad, Telangana – 500001, India • Grievance Officer: +91 7989133869 • Email: sweetsoulsmatrimony69@gmail.com (24x7 online support).',
      ],
    },
    stories: {
      title: 'Success Stories & Grand Launch Gold Coin Offer',
      body: [
        'At Sweet Souls Matrimony, we publish only genuine, verified couple stories shared with explicit family consent.',
        'Grand Launch 22K Gold Coin Offer Terms: Valid until 31 March 2027 for the first 10 verified couples who meet and marry through Sweet Souls Matrimony. Each eligible couple receives a 1 gram 22K hallmarked Gold Coin.',
        'How to Claim: Both partners must maintain verified profiles, submit marriage registration/wedding proof within 60 days of marriage to sweetsoulsmatrimony69@gmail.com or via Customer Support, and consent to verification.',
      ],
    },
    terms: {
      title: 'Terms of Service (Effective: 26 December 2026)',
      body: [
        termsSec.termsText ||
          '1. Eligibility (18+ Only): Membership on Sweet Souls Matrimony is strictly restricted to individuals aged 18 years or older (21+ for grooms as per applicable Indian law) who are legally eligible to marry and seeking genuine matrimonial alliances.',
        '2. Profile Authenticity & Verification: Members must provide accurate personal, educational, career, and family details. Fake profiles, commercial solicitation, harassment, or misrepresentation result in immediate account suspension.',
        '3. Privacy & Member-Only Access: Member profiles and contact information are strictly visible only to registered, logged-in members according to their active plan limits.',
        '4. Subscriptions & Billing: Paid plans carry clear validity durations (1, 3, or 6 months) and attract 18% GST. Plan benefits expire at the end of the selected term.',
        '5. Grievance Redressal: Sweet Souls Matrimony Services, Hyderabad, Telangana – 500001, India. Grievance Officer: sweetsoulsmatrimony69@gmail.com | +91 7989133869.',
      ],
    },
    privacy: {
      title: 'Privacy Policy (Effective: 26 December 2026)',
      body: [
        termsSec.privacyText ||
          '1. Information We Collect: Sweet Souls Matrimony Services collects profile details (name, age, education, profession, family details, preferences), contact details (email, phone), and optional government ID proofs strictly for matchmaking and account verification.',
        '2. Cookies & Local Storage: We use essential session tokens and local storage to keep you securely signed in, preserve registration progress, and remember display preferences. We do not use third-party advertising trackers.',
        '3. Restricted Profile & ID Access: Full member profiles are hidden from unregistered visitors. Uploaded ID proofs are stored privately with restricted admin-only access and are never shown on public or member-facing profiles.',
        '4. Data Retention: Your profile and account data are retained while your account remains active. Upon a deletion request, your personal profile and uploaded documents are deleted or anonymized within 30 days, except billing records required by Indian tax law.',
        '5. Your Rights & Grievance Contact: You have the right to access, correct, deactivate, or request deletion of your personal data at any time via My Profile or by contacting our Grievance Officer at sweetsoulsmatrimony69@gmail.com or +91 7989133869 (Hyderabad, Telangana – 500001, India).',
      ],
    },
    refund: {
      title: 'Refund & Cancellation Policy',
      body: [
        termsSec.refundText ||
          '1. Free Trial: Free Soul is a 7-day free trial (₹0) with no payment required.',
        '2. Paid Plan Cancellation: You may deactivate or stop using your profile at any time; active paid plans remain valid until their expiry date without automatic hidden renewals.',
        '3. Refund Eligibility: Paid membership fees are non-refundable once the plan is activated and profile/contact views or chat benefits have been utilized.',
        '4. Failed or Duplicate Payments: If an amount is debited due to a network error or duplicate Razorpay transaction without plan activation, a full refund is processed to the original payment method within 5–7 business days.',
        '5. Billing Support: Raise a ticket in Customer Support & Complaints or email sweetsoulsmatrimony69@gmail.com / call +91 7989133869 with your Order/Payment ID.',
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
