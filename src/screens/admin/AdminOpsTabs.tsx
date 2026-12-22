import React, { useEffect, useState } from 'react';
import {
  Activity,
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  FileSpreadsheet,
  FileText,
  Filter,
  Flag,
  HelpCircle,
  KeyRound,
  Layers,
  Mail,
  MessageSquare,
  MousePointerClick,
  Paperclip,
  Plus,
  Search,
  Send,
  ShieldAlert,
  Star,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { MiniKpi } from './AdminCoreTabs';
import { LaunchEntranceModal } from '../../components/LaunchEntranceModal';

/* -------------------------------------------------------------------------- */
/* 9. NOTIFICATIONS TAB (image copy 24.png)                                   */
/* -------------------------------------------------------------------------- */
export const NotificationsTab: React.FC<{
  broadcasts: any[];
  setBroadcasts: React.Dispatch<React.SetStateAction<any[]>>;
  emailLogs?: any[];
  resetLogs?: any[];
}> = ({ broadcasts, setBroadcasts, emailLogs = [], resetLogs = [] }) => {
  const { sendAdminNotification, showToast } = useApp();
  const [subTab, setSubTab] = useState<'all' | 'sent' | 'scheduled' | 'email_logs' | 'reset_logs'>('all');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [scheduleMode, setScheduleMode] = useState<'now' | 'later'>('now');
  const [form, setForm] = useState({ title: '', message: '', type: 'Match', audience: 'All Members' });

  const allNotifs = broadcasts
    .map((b) => ({
      ...b,
      sentOn: b.created_at || 'Just now',
      reach: b.reach || '100%',
    }))
    .filter((n) => {
      if (search && !n.title.toLowerCase().includes(search.toLowerCase()) && !n.message.toLowerCase().includes(search.toLowerCase())) return false;
      if (typeFilter !== 'All' && n.type !== typeFilter) return false;
      return true;
    });

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.message.trim()) return;
    try {
      const res = await api.sendBroadcastNotification({
        ...form,
        status: scheduleMode === 'now' ? 'Sent' : 'Scheduled',
      });
      setBroadcasts((prev) => [res.notification, ...prev]);
      sendAdminNotification(form.title, form.message, form.type.toLowerCase() as any);
      setForm({ title: '', message: '', type: 'Match', audience: 'All Members' });
      showToast('Notification sent & visible on website!');
    } catch (err: any) {
      showToast(err.message);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-extrabold text-[#0c1f57]">Notifications</h2>
          <p className="text-xs text-slate-500">Send and manage notifications to members.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setSubTab('email_logs')} className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#0c1f57] flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5" /> OTP &amp; Email Logs ({emailLogs.length})
          </button>
          <button onClick={() => document.getElementById('notif-title-input')?.focus()} className="px-4 py-2 rounded-xl bg-sweet-btn text-white text-xs font-bold flex items-center gap-1.5 shadow">
            <Plus className="w-4 h-4" /> Create Notification
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <MiniKpi icon={<Send className="w-5 h-5 text-[#ec0075]" />} iconBg="bg-pink-50" label="Broadcasts Sent" value={broadcasts.length} />
        <MiniKpi icon={<CheckCircle2 className="w-5 h-5 text-emerald-600" />} iconBg="bg-emerald-50" label="SMTP Emails Sent" value={emailLogs.filter((e) => e.status === 'sent').length} />
        <MiniKpi icon={<Eye className="w-5 h-5 text-amber-500" />} iconBg="bg-amber-50" label="Password Resets" value={resetLogs.length} />
        <MiniKpi icon={<MousePointerClick className="w-5 h-5 text-[#0a4bb5]" />} iconBg="bg-blue-50" label="Email Failures" value={emailLogs.filter((e) => e.status === 'failed').length} />
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'all', label: 'All Notifications', icon: Layers },
            { id: 'sent', label: 'Sent', icon: Send },
            { id: 'scheduled', label: 'Scheduled', icon: Calendar },
            { id: 'email_logs', label: 'OTP & Email Logs', icon: FileText },
            { id: 'reset_logs', label: 'Password Reset Logs', icon: Copy },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setSubTab(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 ${
                subTab === t.id ? 'bg-sweet-btn text-white shadow' : 'bg-white text-[#0c1f57] border border-slate-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 space-y-3">
          <div className="bg-white rounded-2xl p-2.5 border border-slate-200 flex flex-wrap gap-2">
            <div className="flex-1 min-w-[160px] flex items-center bg-slate-50 rounded-xl px-3 py-1.5 border border-slate-200">
              <Search className="w-3.5 h-3.5 text-slate-400 mr-2" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by title or message..." className="w-full bg-transparent text-xs focus:outline-none" />
            </div>
            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold">
              <option value="All">Type: All</option>
              <option value="Match">Match</option>
              <option value="Subscription">Subscription</option>
              <option value="Offer">Offer</option>
              <option value="Verification">Verification</option>
            </select>
          </div>

          {subTab === 'email_logs' ? (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[560px]">
                <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-3">Recipient</th>
                    <th className="p-3">Subject</th>
                    <th className="p-3">Template</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {emailLogs.length === 0 ? (
                    <tr><td colSpan={5} className="p-6 text-center text-slate-400">No SMTP emails sent yet.</td></tr>
                  ) : (
                    emailLogs.map((log: any) => (
                      <tr key={log.id}>
                        <td className="p-3 font-bold text-[#0c1f57]">{log.to_email}</td>
                        <td className="p-3">{log.subject}</td>
                        <td className="p-3 uppercase text-[10px] font-bold text-[#ec0075]">{log.template}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${log.status === 'sent' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                            {log.status}
                          </span>
                        </td>
                        <td className="p-3 text-slate-500 text-[11px]">{log.created_at}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          ) : subTab === 'reset_logs' ? (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[460px]">
                <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-3">Email</th>
                    <th className="p-3">Event</th>
                    <th className="p-3">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {resetLogs.length === 0 ? (
                    <tr><td colSpan={3} className="p-6 text-center text-slate-400">No password reset events yet.</td></tr>
                  ) : (
                    resetLogs.map((r: any) => (
                      <tr key={r.id}>
                        <td className="p-3 font-bold text-[#0c1f57]">{r.email}</td>
                        <td className="p-3 text-xs font-bold text-[#0a4bb5]">{r.event}</td>
                        <td className="p-3 text-slate-500 text-[11px]">{r.created_at}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[650px]">
              <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                <tr>
                  <th className="p-3">Title & Message</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Audience</th>
                  <th className="p-3">Sent On</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Reach</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {allNotifs.map((n) => (
                  <tr key={n.id}>
                    <td className="p-3">
                      <div className="font-extrabold text-[#0c1f57]">{n.title}</div>
                      <div className="text-[11px] text-slate-500">{n.message}</div>
                    </td>
                    <td className="p-3"><span className="px-2 py-0.5 rounded-full bg-pink-50 text-[#ec0075] text-[10px] font-bold">{n.type}</span></td>
                    <td className="p-3 text-slate-600">{n.audience}</td>
                    <td className="p-3 text-slate-500 text-[11px]">{n.sentOn}</td>
                    <td className="p-3"><span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">● {n.status}</span></td>
                    <td className="p-3 font-bold text-[#0c1f57]">{n.reach}</td>
                    <td className="p-3 text-right">
                      <div className="inline-flex gap-1">
                        <button onClick={() => setForm({ title: n.title, message: n.message, type: n.type, audience: n.audience })} title="Duplicate to form" className="p-1 text-slate-500 hover:text-[#ec0075]">
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        {!String(n.id).startsWith('def-') && (
                          <button
                            onClick={async () => {
                              await api.deleteBroadcastNotification(n.id);
                              setBroadcasts((prev) => prev.filter((x) => x.id !== n.id));
                            }}
                            className="text-rose-600 p-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          )}
        </div>

        <form onSubmit={handleSend} className="lg:col-span-4 bg-white rounded-2xl p-4 border border-slate-200 space-y-3 h-fit">
          <h3 className="text-sm font-extrabold text-[#0c1f57] flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#ec0075]" /> Create Notification
          </h3>
          <div>
            <label className="text-[11px] font-bold text-[#0c1f57]">Title *</label>
            <input id="notif-title-input" required placeholder="Enter notification title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
          </div>
          <div>
            <label className="text-[11px] font-bold text-[#0c1f57]">Message *</label>
            <textarea required maxLength={200} rows={3} placeholder="Enter notification message..." value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold resize-none" />
            <div className="text-right text-[10px] text-slate-400">{form.message.length} / 200</div>
          </div>
          <div>
            <label className="text-[11px] font-bold text-[#0c1f57]">Notification Type *</label>
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold">
              <option value="Match">Match</option>
              <option value="Subscription">Subscription</option>
              <option value="Offer">Offer</option>
              <option value="System">System</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] font-bold text-[#0c1f57]">Send To *</label>
            <select value={form.audience} onChange={(e) => setForm({ ...form, audience: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold">
              <option value="All Members">All Members</option>
              <option value="Subscribed Members">Subscribed Members</option>
              <option value="Free Members">Free Members</option>
            </select>
          </div>
          <div className="flex items-center gap-4 text-xs font-bold text-[#0c1f57]">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input type="radio" checked={scheduleMode === 'now'} onChange={() => setScheduleMode('now')} className="accent-[#ec0075]" />
              Send Now
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input type="radio" checked={scheduleMode === 'later'} onChange={() => setScheduleMode('later')} className="accent-[#ec0075]" />
              Schedule for Later
            </label>
          </div>
          <button type="submit" className="w-full bg-sweet-btn text-white font-bold py-2.5 rounded-full text-xs flex items-center justify-center gap-1.5 shadow">
            <Send className="w-3.5 h-3.5" /> Send Notification
          </button>
        </form>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 10. REPORTS, ANALYTICS & INTEGRATION MONITORING TAB                        */
/* -------------------------------------------------------------------------- */
export const ReportsMonitoringTab: React.FC<{
  monitoring: any;
  setMonitoring: React.Dispatch<React.SetStateAction<any>>;
}> = ({ monitoring, setMonitoring }) => {
  const { showToast } = useApp();
  const [testingRedis, setTestingRedis] = useState(false);

  const handleTestRedis = async () => {
    setTestingRedis(true);
    try {
      const res = await api.testRedis();
      showToast(res.ok ? `Redis Connected (${res.pong})` : `Redis Disconnected: ${res.error}`);
      const mon = await api.getMonitoring();
      setMonitoring(mon);
    } finally {
      setTestingRedis(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-extrabold text-[#0c1f57]">Reports, Analytics & System Monitoring</h2>
          <p className="text-xs text-slate-500">Live status of Backend API, SQLite DB, Redis, Razorpay Test Mode, AWS S3, CSV & PEM.</p>
        </div>
        <button disabled={testingRedis} onClick={handleTestRedis} className="bg-sweet-btn text-white text-xs font-bold px-4 py-2 rounded-xl shadow">
          {testingRedis ? 'Testing Redis...' : 'Test Redis Connection'}
        </button>
      </div>

      {monitoring && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {Object.entries(monitoring.services).map(([name, svc]: [string, any]) => (
              <div key={name} className="bg-white rounded-2xl p-3.5 border border-slate-200 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase text-[#0c1f57]">{name}</span>
                  <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${svc.status === 'connected' ? 'bg-emerald-50 text-emerald-700' : svc.status === 'error' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700'}`}>
                    {svc.status}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1 truncate">{svc.detail}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2">
              <h3 className="text-xs font-extrabold uppercase text-[#0c1f57] flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-[#ec0075]" /> Redis Logs
              </h3>
              <div className="max-h-48 overflow-y-auto space-y-1.5 text-[11px]">
                {monitoring.redisLogs.map((l: any) => (
                  <div key={l.id} className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                    <strong className={l.level === 'error' ? 'text-rose-600' : 'text-emerald-600'}>[{l.level}]</strong> {l.message}
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2">
              <h3 className="text-xs font-extrabold uppercase text-[#0c1f57]">Admin Audit Logs</h3>
              <div className="max-h-48 overflow-y-auto space-y-1.5 text-[11px]">
                {monitoring.auditLogs.map((a: any) => (
                  <div key={a.id} className="p-2 rounded-lg bg-slate-50 border border-slate-100 flex justify-between gap-2">
                    <span><strong>{a.action}</strong> • {a.target}</span>
                    <span className="text-slate-400">{a.actor}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 11. SUPPORT & ENQUIRIES TAB (image copy 25.png)                            */
/* -------------------------------------------------------------------------- */
export const SupportEnquiriesTab: React.FC = () => {
  const { showToast } = useApp();
  const [complaints, setComplaints] = useState<any[]>([]);
  const [adminNotifs, setAdminNotifs] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const [detail, setDetail] = useState<{ complaint: any; messages: any[]; attachments: any[]; notes: any[]; history: any[] } | null>(null);
  const [replyText, setReplyText] = useState('');
  const [replyAttachment, setReplyAttachment] = useState<File | null>(null);
  const [noteText, setNoteText] = useState('');
  const [assignInput, setAssignInput] = useState('');

  const loadComplaints = async () => {
    try {
      const res = await api.getAdminComplaints();
      setComplaints(res.complaints || []);
      setAdminNotifs(res.notifications || []);
      if (!selectedId && res.complaints?.[0]?.id) {
        setSelectedId(res.complaints[0].id);
      }
    } catch {
      // ignore
    }
  };

  const loadDetail = async (id: string) => {
    if (!id) return;
    try {
      const res = await api.getAdminComplaintDetail(id);
      setDetail(res);
      setAssignInput(res.complaint?.assigned_to || '');
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadComplaints();
    const timer = setInterval(() => {
      loadComplaints();
      if (selectedId) loadDetail(selectedId);
    }, 4000);
    return () => clearInterval(timer);
  }, [selectedId]);

  useEffect(() => {
    if (selectedId) loadDetail(selectedId);
  }, [selectedId]);

  const visibleComplaints = complaints
    .filter((t) => {
      if (statusFilter !== 'All' && t.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && t.category !== categoryFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        const hit =
          String(t.id || '').toLowerCase().includes(q) ||
          String(t.subject || '').toLowerCase().includes(q) ||
          String(t.customer_name || '').toLowerCase().includes(q) ||
          String(t.customer_phone || '').toLowerCase().includes(q) ||
          String(t.customer_email || '').toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    })
    .sort((a, b) => {
      const ta = new Date(a.created_at || 0).getTime();
      const tb = new Date(b.created_at || 0).getTime();
      return sortOrder === 'newest' ? tb - ta : ta - tb;
    });

  const active = detail?.complaint || visibleComplaints.find((t) => t.id === selectedId) || visibleComplaints[0];

  const handleStatusChange = async (newStatus: string) => {
    if (!active) return;
    try {
      await api.updateAdminComplaint(active.id, { status: newStatus });
      showToast(`Complaint ${active.id} marked as ${newStatus}`);
      await loadComplaints();
      await loadDetail(active.id);
    } catch (err: any) {
      showToast(err.message || 'Status update failed');
    }
  };

  const handleAssign = async () => {
    if (!active) return;
    try {
      await api.updateAdminComplaint(active.id, { assignedTo: assignInput.trim() });
      showToast(`Assigned to ${assignInput.trim() || 'Unassigned'}`);
      await loadComplaints();
      await loadDetail(active.id);
    } catch (err: any) {
      showToast(err.message || 'Failed to assign agent');
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!active || (!replyText.trim() && !replyAttachment)) return;
    try {
      await api.sendAdminComplaintMessage(active.id, replyText.trim(), undefined, replyAttachment);
      setReplyText('');
      setReplyAttachment(null);
      await loadDetail(active.id);
      await loadComplaints();
      showToast('Reply sent to customer!');
    } catch (err: any) {
      showToast(err.message || 'Reply failed');
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!active || !noteText.trim()) return;
    try {
      await api.addAdminComplaintNote(active.id, noteText.trim());
      setNoteText('');
      await loadDetail(active.id);
      showToast('Private internal note saved');
    } catch (err: any) {
      showToast(err.message || 'Failed to save note');
    }
  };

  const countBy = (s: string) => complaints.filter((c) => c.status === s).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-extrabold text-[#0c1f57]">Customer Support &amp; Complaints</h2>
          <p className="text-xs text-slate-500">Live synchronized complaints, customer chat, status workflow &amp; private admin notes.</p>
        </div>
        {adminNotifs.length > 0 && (
          <button
            type="button"
            onClick={() => api.markAdminSupportNotificationsRead().then(() => setAdminNotifs([]))}
            className="px-3 py-1.5 rounded-full bg-[#ec0075] text-white text-xs font-bold shadow flex items-center gap-1.5"
          >
            <Bell className="w-3.5 h-3.5" /> {adminNotifs.length} Unread Alert{adminNotifs.length > 1 ? 's' : ''} • Clear
          </button>
        )}
      </div>

      {/* 7 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
        <MiniKpi icon={<HelpCircle className="w-4 h-4 text-[#ec0075]" />} iconBg="bg-pink-50" label="Total" value={complaints.length} />
        <MiniKpi icon={<Flag className="w-4 h-4 text-rose-600" />} iconBg="bg-rose-50" label="Submitted" value={countBy('Submitted')} />
        <MiniKpi icon={<Eye className="w-4 h-4 text-indigo-600" />} iconBg="bg-indigo-50" label="Under Review" value={countBy('Under Review')} />
        <MiniKpi icon={<Clock className="w-4 h-4 text-blue-600" />} iconBg="bg-blue-50" label="In Progress" value={countBy('In Progress')} />
        <MiniKpi icon={<Mail className="w-4 h-4 text-amber-600" />} iconBg="bg-amber-50" label="Waiting Cust." value={countBy('Waiting for Customer Response')} />
        <MiniKpi icon={<CheckCircle2 className="w-4 h-4 text-emerald-600" />} iconBg="bg-emerald-50" label="Resolved" value={countBy('Resolved') + countBy('Closed')} />
        <MiniKpi icon={<ShieldAlert className="w-4 h-4 text-purple-600" />} iconBg="bg-purple-50" label="Reopened" value={countBy('Reopened')} />
      </div>

      {/* Search, Filters & Sort */}
      <div className="bg-white rounded-2xl p-3 border border-slate-200 flex flex-wrap gap-2 items-center text-xs">
        <div className="flex-1 min-w-[200px] flex items-center bg-slate-50 rounded-xl px-3 py-2 border border-slate-200">
          <Search className="w-3.5 h-3.5 text-slate-400 mr-2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID, name, phone, email, subject..."
            className="w-full bg-transparent focus:outline-none font-semibold"
          />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 font-bold">
          <option value="All">All Statuses</option>
          {['Submitted', 'Under Review', 'In Progress', 'Waiting for Customer Response', 'Resolved', 'Closed', 'Reopened'].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 font-bold">
          <option value="All">All Categories</option>
          {['Subscription & Billing', 'Payment / Razorpay Issue', 'Profile & Verification', 'Fake Profile / Misuse', 'Chat & Messaging', 'Technical Issue', 'Other'].map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value as any)} className="px-3 py-2 rounded-xl border border-slate-200 font-bold">
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Complaints List */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-3 border border-slate-200 space-y-2 max-h-[680px] overflow-y-auto">
          {visibleComplaints.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-8">No complaints match your filters.</p>
          ) : (
            visibleComplaints.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedId(t.id)}
                className={`w-full text-left p-3 rounded-xl border transition ${
                  active?.id === t.id ? 'bg-pink-50/70 border-[#ec0075]' : 'bg-white border-slate-100 hover:bg-slate-50'
                }`}
              >
                <div className="flex justify-between items-center text-[11px] font-extrabold text-[#0c1f57]">
                  <span>{t.id} • {t.member_id || 'Member'}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] ${
                    t.status === 'Resolved' || t.status === 'Closed' ? 'bg-emerald-50 text-emerald-700' :
                    t.status === 'Reopened' ? 'bg-rose-50 text-rose-600' :
                    'bg-blue-50 text-[#0a4bb5]'
                  }`}>
                    {t.status}
                  </span>
                </div>
                <div className="text-xs font-bold text-[#0c1f57] mt-1 truncate">{t.subject}</div>
                <div className="text-[11px] text-slate-500 truncate">
                  {t.customer_name || 'Customer'} • {t.customer_phone || t.customer_email || 'No contact'}
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">{t.category} • {t.created_at}</div>
              </button>
            ))
          )}
        </div>

        {/* Right: Complaint Details + Live Chat + Private Notes */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-4 border border-slate-200 flex flex-col justify-between space-y-3">
          {active ? (
            <>
              <div className="space-y-3">
                <div className="flex flex-wrap justify-between items-start gap-2 border-b border-slate-100 pb-2.5">
                  <div>
                    <h3 className="text-sm font-extrabold text-[#0c1f57]">{active.id}: {active.subject}</h3>
                    <p className="text-[11px] text-slate-500">
                      {active.customer_name} ({active.member_id}) • {active.customer_phone} • {active.customer_email}
                      {active.order_id ? ` • Order: ${active.order_id}` : ''}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <select
                      value={active.status}
                      onChange={(e) => handleStatusChange(e.target.value)}
                      className="px-2.5 py-1 rounded-xl border border-slate-200 text-xs font-bold bg-slate-50"
                    >
                      {['Submitted', 'Under Review', 'In Progress', 'Waiting for Customer Response', 'Resolved', 'Closed', 'Reopened'].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => handleStatusChange('Resolved')}
                      className="px-2.5 py-1 rounded-xl bg-emerald-600 text-white text-[11px] font-bold"
                    >
                      Mark Resolved
                    </button>
                  </div>
                </div>

                {/* Agent Assignment */}
                <div className="flex flex-wrap items-center gap-2 text-xs bg-slate-50 p-2 rounded-xl border border-slate-100">
                  <span className="font-bold text-[#0c1f57]">Assigned Agent:</span>
                  <input
                    value={assignInput}
                    onChange={(e) => setAssignInput(e.target.value)}
                    placeholder="Agent name or email"
                    className="flex-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white font-semibold"
                  />
                  <button type="button" onClick={handleAssign} className="px-3 py-1 rounded-lg bg-[#0c1f57] text-white font-bold">
                    Assign
                  </button>
                </div>

                {/* Live Conversation */}
                <div className="max-h-60 overflow-y-auto space-y-2 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {(detail?.messages || [{ id: 'init', sender_role: 'customer', sender_name: active.customer_name, message: active.message, created_at: active.created_at }]).map((m: any) => {
                    const isAdmin = m.sender_role === 'admin';
                    return (
                      <div key={m.id} className={`flex flex-col ${isAdmin ? 'items-end' : 'items-start'}`}>
                        <span className="text-[10px] font-bold text-slate-400 mb-0.5">
                          {isAdmin ? 'Support Team' : m.sender_name || 'Customer'} • {m.created_at}
                        </span>
                        <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-xs ${
                          isAdmin ? 'bg-[#0c1f57] text-white' : 'bg-white border border-pink-100 text-[#0c1f57]'
                        }`}>
                          {m.attachment_url && (
                            <a href={m.attachment_url} target="_blank" rel="noreferrer" className="block mb-1">
                              <img src={m.attachment_url} alt="Attachment" className="max-h-32 rounded-lg object-cover" />
                            </a>
                          )}
                          <p className="whitespace-pre-wrap">{m.message}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Reply Form */}
                <form onSubmit={handleSendReply} className="flex gap-2">
                  <label className="p-2 rounded-xl bg-slate-100 text-[#0c1f57] cursor-pointer shrink-0" title="Attach file">
                    <Paperclip className="w-4 h-4" />
                    <input type="file" accept="image/*,.pdf" className="hidden" onChange={(e) => setReplyAttachment(e.target.files?.[0] || null)} />
                  </label>
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder={replyAttachment ? `Attached: ${replyAttachment.name}` : 'Reply to customer in live chat...'}
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                  />
                  <button type="submit" className="bg-sweet-btn text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1 shrink-0">
                    <Send className="w-3.5 h-3.5" /> Send
                  </button>
                </form>

                {/* Private Internal Admin Notes (Hidden from customer) */}
                <div className="bg-amber-50/70 rounded-xl p-3 border border-amber-200 space-y-2 text-xs">
                  <div className="font-extrabold text-amber-900">Private Internal Notes (Admin Only)</div>
                  {(detail?.notes || []).map((n: any) => (
                    <div key={n.id} className="bg-white rounded-lg p-2 border border-amber-100 text-[11px]">
                      <span className="font-bold text-amber-800">{n.admin_email}</span> ({n.created_at}): {n.note}
                    </div>
                  ))}
                  <form onSubmit={handleAddNote} className="flex gap-2">
                    <input
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      placeholder="Add internal note (never visible to customer)..."
                      className="flex-1 px-2.5 py-1.5 rounded-lg border border-amber-200 bg-white font-semibold"
                    />
                    <button type="submit" className="px-3 py-1.5 rounded-lg bg-amber-700 text-white font-bold">
                      Save Note
                    </button>
                  </form>
                </div>
              </div>
            </>
          ) : (
            <p className="text-xs text-slate-400 text-center py-8">Select a complaint to manage &amp; chat.</p>
          )}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 12. SETTINGS + AWS S3 + API KEY VAULT + CSV/PEM (image copy 26.png)        */
/* -------------------------------------------------------------------------- */
export const SettingsTab: React.FC<{
  keys: any[];
  setKeys: React.Dispatch<React.SetStateAction<any[]>>;
  csvImports: any[];
  setCsvImports: React.Dispatch<React.SetStateAction<any[]>>;
  pemCerts: any[];
  setPemCerts: React.Dispatch<React.SetStateAction<any[]>>;
}> = ({ keys, setKeys, csvImports, setCsvImports, pemCerts, setPemCerts }) => {
  const { platformSettings, refreshPublicConfig, showToast } = useApp();
  const [subTab, setSubTab] = useState<'general' | 'keys' | 'files'>('general');
  const [form, setForm] = useState<any>({ ...platformSettings });
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [previewLaunch, setPreviewLaunch] = useState(false);

  const [newKey, setNewKey] = useState({ provider: 'razorpay', label: '', keyId: '', keySecret: '', mode: 'test' });
  const [testingKeyId, setTestingKeyId] = useState<string | null>(null);
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvPreview, setCsvPreview] = useState<any | null>(null);
  const [pemFile, setPemFile] = useState<File | null>(null);

  const handleSaveGeneral = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.patchSettings(form);
      await refreshPublicConfig();
      showToast('General Settings saved & synced to live website!');
    } catch (err: any) {
      showToast(err.message);
    }
  };

  const handleS3LogoUpload = async (file?: File) => {
    if (!file) return;
    setUploadingLogo(true);
    try {
      const res = await api.uploadToS3(file);
      setForm((f: any) => ({ ...f, logo_url: res.url }));
      await api.patchSettings({ logo_url: res.url });
      await refreshPublicConfig();
      showToast('Logo uploaded to AWS S3 (sweetsoul) & updated live!');
    } catch (err: any) {
      showToast(err.message);
    } finally {
      setUploadingLogo(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'general', label: 'General Settings' },
            { id: 'keys', label: 'API Key Vault (Razorpay / AWS S3)' },
            { id: 'files', label: 'CSV & PEM Uploads' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            onClick={() => setSubTab(t.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold ${
              subTab === t.id ? 'bg-sweet-btn text-white shadow' : 'bg-white text-[#0c1f57] border border-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === 'general' && (
        <form onSubmit={handleSaveGeneral} className="bg-white rounded-2xl p-5 border border-slate-200 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-base font-extrabold text-[#0c1f57]">General Settings</h3>
              <p className="text-xs text-slate-500">Update your platform&apos;s basic information, logo (AWS S3), and identity.</p>
            </div>
            <button type="submit" className="bg-sweet-btn text-white text-xs font-bold px-4 py-2 rounded-xl shadow flex items-center gap-1.5">
              <Check className="w-4 h-4" /> Save Changes
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="font-bold text-[#0c1f57]">Platform Name *</label>
              <input value={form.platform_name} onChange={(e) => setForm({ ...form, platform_name: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 font-semibold" />
            </div>
            <div>
              <label className="font-bold text-[#0c1f57]">Platform Tagline</label>
              <input value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 font-semibold" />
            </div>
            <div>
              <label className="font-bold text-[#0c1f57]">Admin Email *</label>
              <input value={form.admin_email} onChange={(e) => setForm({ ...form, admin_email: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 font-semibold" />
            </div>
            <div>
              <label className="font-bold text-[#0c1f57]">Support Email</label>
              <input value={form.support_email} onChange={(e) => setForm({ ...form, support_email: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 font-semibold" />
            </div>
            <div>
              <label className="font-bold text-[#0c1f57]">Contact Number (Helpline)</label>
              <input value={form.contact_number} onChange={(e) => setForm({ ...form, contact_number: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 font-semibold" />
            </div>
            <div>
              <label className="font-bold text-[#0c1f57]">Office / Contact Address</label>
              <input value={form.contact_address || ''} onChange={(e) => setForm({ ...form, contact_address: e.target.value })} placeholder="Hyderabad, Telangana, India" className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 font-semibold" />
            </div>
            <div>
              <label className="font-bold text-[#0c1f57]">Time Zone</label>
              <input value={form.timezone} onChange={(e) => setForm({ ...form, timezone: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 font-semibold" />
            </div>
            <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-3 items-center bg-amber-50/60 p-3 rounded-xl border border-amber-200">
              <label className="flex items-center gap-2 font-bold text-[#0c1f57] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.announcement_bar_enabled !== 0}
                  onChange={(e) => setForm({ ...form, announcement_bar_enabled: e.target.checked ? 1 : 0 })}
                  className="accent-[#ec0075]"
                />
                <span>Show Top Announcement Bar</span>
              </label>
              <div className="md:col-span-2">
                <input
                  value={form.announcement_bar_text || ''}
                  onChange={(e) => setForm({ ...form, announcement_bar_text: e.target.value })}
                  placeholder="✨ Grand Launch Offer: First 10 Couples Get a 22K Gold Coin Welcome Gift! ✨"
                  className="w-full px-3 py-2 rounded-xl border border-amber-200 font-semibold bg-white"
                />
              </div>
            </div>

            {/* Header Title, Animation & Photo Limit Controls */}
            <div>
              <label className="font-bold text-[#0c1f57]">Header Brand Title</label>
              <input
                value={form.header_title || 'Sweet Souls Matrimony'}
                onChange={(e) => setForm({ ...form, header_title: e.target.value })}
                className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 font-semibold"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-bold text-[#0c1f57]">Max Profile Photos</label>
                <input
                  type="number"
                  min={1}
                  max={15}
                  value={form.max_profile_photos ?? 6}
                  onChange={(e) => setForm({ ...form, max_profile_photos: Number(e.target.value) })}
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 font-semibold"
                />
              </div>
              <label className="flex items-center gap-2 mt-5 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 font-bold text-[#0c1f57] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.header_animation_enabled !== 0}
                  onChange={(e) => setForm({ ...form, header_animation_enabled: e.target.checked ? 1 : 0 })}
                  className="accent-[#ec0075]"
                />
                <span>Header Animation</span>
              </label>
            </div>
          </div>

          {/* New Year Special Offer Banner Controls */}
          <div className="rounded-2xl border border-amber-300 bg-gradient-to-r from-amber-50/70 to-pink-50/60 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-extrabold text-[#0c1f57]">New Year Special Offer Banner</h4>
                <p className="text-[11px] text-slate-500">Connected directly to Checkout; automatically hides after End Date.</p>
              </div>
              <label className="flex items-center gap-2 text-xs font-bold text-[#0c1f57] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.special_offer_enabled !== 0}
                  onChange={(e) => setForm({ ...form, special_offer_enabled: e.target.checked ? 1 : 0 })}
                  className="accent-[#ec0075]"
                />
                <span>Offer Active</span>
              </label>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
              <input
                value={form.special_offer_title || ''}
                onChange={(e) => setForm({ ...form, special_offer_title: e.target.value })}
                placeholder="Offer Title (e.g. NEW YEAR SPECIAL OFFER)"
                className="px-3 py-2 rounded-xl border border-slate-200 bg-white font-semibold"
              />
              <input
                value={form.special_offer_price || ''}
                onChange={(e) => setForm({ ...form, special_offer_price: e.target.value })}
                placeholder="Offer Price (e.g. ₹999)"
                className="px-3 py-2 rounded-xl border border-slate-200 bg-white font-semibold"
              />
              <select
                value={form.special_offer_plan_id || 'gold'}
                onChange={(e) => setForm({ ...form, special_offer_plan_id: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200 bg-white font-bold"
              >
                <option value="silver">Silver Souls</option>
                <option value="gold">Golden Soul</option>
                <option value="diamond">Diamond Soul</option>
                <option value="platinum">Platinum Soul</option>
                <option value="prime">Prime Soul</option>
              </select>
              <input
                value={form.special_offer_description || ''}
                onChange={(e) => setForm({ ...form, special_offer_description: e.target.value })}
                placeholder="Offer description..."
                className="md:col-span-3 px-3 py-2 rounded-xl border border-slate-200 bg-white font-semibold"
              />
              <div>
                <label className="text-[10px] font-bold text-slate-500">Start Date</label>
                <input
                  type="date"
                  value={form.special_offer_start_date || ''}
                  onChange={(e) => setForm({ ...form, special_offer_start_date: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-xl border border-slate-200 bg-white font-semibold"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500">End Date</label>
                <input
                  type="date"
                  value={form.special_offer_end_date || ''}
                  onChange={(e) => setForm({ ...form, special_offer_end_date: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-xl border border-slate-200 bg-white font-semibold"
                />
              </div>
            </div>
          </div>

          {/* Launch Management Section */}
          <div className="rounded-2xl border border-pink-200 bg-pink-50/40 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-extrabold text-[#0c1f57]">Launch Management &amp; Countdown Control</h4>
                <p className="text-[11px] text-slate-500">Enable/disable the 1-2-3 curtain-opening entrance experience.</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewLaunch(true)}
                className="px-3.5 py-1.5 rounded-xl bg-[#0a4bb5] text-white text-xs font-bold flex items-center gap-1.5"
              >
                <Eye className="w-3.5 h-3.5" /> Preview Launch Page
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <label className="flex items-center gap-2 bg-white px-3 py-2.5 rounded-xl border border-slate-200 font-bold text-[#0c1f57] cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(form.launch_mode_enabled)}
                  onChange={(e) => setForm({ ...form, launch_mode_enabled: e.target.checked ? 1 : 0 })}
                  className="accent-[#ec0075]"
                />
                <span>Enable Launch Mode</span>
              </label>
              <label className="flex items-center gap-2 bg-white px-3 py-2.5 rounded-xl border border-slate-200 font-bold text-[#0c1f57] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.launch_animation_enabled !== 0}
                  onChange={(e) => setForm({ ...form, launch_animation_enabled: e.target.checked ? 1 : 0 })}
                  className="accent-[#ec0075]"
                />
                <span>Enable Entrance Curtain Animation</span>
              </label>
              <div>
                <label className="font-bold text-[#0c1f57]">Launch Date &amp; Time</label>
                <input
                  type="text"
                  placeholder="e.g. 2026-12-20 10:00 AM"
                  value={form.launch_date || ''}
                  onChange={(e) => setForm({ ...form, launch_date: e.target.value })}
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 font-semibold bg-white"
                />
              </div>
              <div>
                <label className="font-bold text-[#0c1f57]">Countdown Steps (1 to N)</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={form.launch_countdown_seconds ?? 3}
                  onChange={(e) => setForm({ ...form, launch_countdown_seconds: Number(e.target.value) })}
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 font-semibold bg-white"
                />
              </div>
              <div className="md:col-span-2">
                <label className="font-bold text-[#0c1f57]">Launch Announcement Text</label>
                <input
                  type="text"
                  value={form.launch_announcement_text || 'Sweet Soul – Find Your Perfect Partner Here.'}
                  onChange={(e) => setForm({ ...form, launch_announcement_text: e.target.value })}
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 font-semibold bg-white"
                />
              </div>
            </div>
          </div>
          <LaunchEntranceModal forceOpen={previewLaunch} onClosePreview={() => setPreviewLaunch(false)} />
          <GoldCoinCampaignAdminBox showToast={showToast} />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="flex flex-wrap items-center gap-4">
              <div className="border border-dashed border-slate-300 rounded-2xl p-3 bg-slate-50">
                <img src={form.logo_url || '/assets/logo.png'} alt="Logo" className="h-14 w-auto object-contain" />
              </div>
              <div className="space-y-1.5">
                <div className="text-xs font-extrabold text-[#0c1f57]">Platform Logo</div>
                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-pink-50 text-xs font-bold text-[#0c1f57] cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[#ec0075]" />
                  <span>{uploadingLogo ? 'Uploading to AWS S3...' : 'Change Logo (AWS S3)'}</span>
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => handleS3LogoUpload(e.target.files?.[0])} />
                </label>
                <p className="text-[10px] text-slate-400">Recommended: 512 × 512 px (PNG, JPG)</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="border border-dashed border-slate-300 rounded-2xl p-3 bg-slate-50">
                <img src={form.favicon_url || '/assets/logo.png'} alt="Favicon" className="h-12 w-12 object-contain rounded-lg" />
              </div>
              <div className="space-y-1.5">
                <div className="text-xs font-extrabold text-[#0c1f57]">Favicon</div>
                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-pink-50 text-xs font-bold text-[#0c1f57] cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[#ec0075]" />
                  <span>Change Favicon</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      try {
                        const res = await api.uploadToS3(f);
                        setForm((prev: any) => ({ ...prev, favicon_url: res.url }));
                        await api.patchSettings({ favicon_url: res.url });
                        await refreshPublicConfig();
                        showToast('Favicon uploaded & updated!');
                      } catch (err: any) {
                        showToast(err.message);
                      }
                    }}
                  />
                </label>
                <p className="text-[10px] text-slate-400">Recommended: 32 × 32 px (ICO, PNG)</p>
              </div>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-[#0c1f57]">Site Description (SEO)</label>
            <textarea rows={2} value={form.seo_description} onChange={(e) => setForm({ ...form, seo_description: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium" />
          </div>
        </form>
      )}

      {subTab === 'keys' && (
        <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
          <h3 className="text-sm font-extrabold text-[#0c1f57] flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[#ec0075]" /> Encrypted API Key Vault
          </h3>
          {keys.map((k) => (
            <div key={k.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <strong className="text-[#0c1f57]">{k.label}</strong> ({k.provider} • {k.mode})
                <div className="font-mono text-[11px] text-slate-500">Key: {k.keyId} | Secret: {k.maskedSecret}</div>
              </div>
              <div className="flex gap-2">
                <button
                  disabled={testingKeyId === k.id}
                  onClick={async () => {
                    setTestingKeyId(k.id);
                    const res = await api.testKey(k.id);
                    setKeys((prev) => prev.map((x) => (x.id === k.id ? res.key : x)));
                    setTestingKeyId(null);
                    showToast(res.message);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#0c1f57] text-white font-bold"
                >
                  {testingKeyId === k.id ? 'Testing...' : 'Test Connection'}
                </button>
              </div>
            </div>
          ))}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const res = await api.addKey(newKey);
              setKeys((prev) => [res.key, ...prev]);
              setNewKey({ provider: 'razorpay', label: '', keyId: '', keySecret: '', mode: 'test' });
              showToast('API Key encrypted & saved');
            }}
            className="grid grid-cols-1 sm:grid-cols-5 gap-2 pt-2 border-t border-slate-100"
          >
            <select value={newKey.provider} onChange={(e) => setNewKey({ ...newKey, provider: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold">
              <option value="razorpay">Razorpay</option>
              <option value="aws_s3">AWS S3</option>
            </select>
            <input required placeholder="Label" value={newKey.label} onChange={(e) => setNewKey({ ...newKey, label: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 text-xs" />
            <input required placeholder="Key ID" value={newKey.keyId} onChange={(e) => setNewKey({ ...newKey, keyId: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 text-xs" />
            <input required type="password" placeholder="Secret" value={newKey.keySecret} onChange={(e) => setNewKey({ ...newKey, keySecret: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 text-xs" />
            <button type="submit" className="bg-sweet-btn text-white rounded-xl text-xs font-bold py-2">Add Key</button>
          </form>
        </div>
      )}

      {subTab === 'files' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
            <h3 className="text-sm font-extrabold text-[#0c1f57] flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-[#ec0075]" /> CSV Import
            </h3>
            <div className="flex flex-wrap gap-2">
              <input type="file" accept=".csv" onChange={(e) => { setCsvFile(e.target.files?.[0] || null); setCsvPreview(null); }} className="text-xs flex-1" />
              <button disabled={!csvFile} onClick={async () => csvFile && setCsvPreview(await api.previewCsv(csvFile))} className="px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-bold">Preview</button>
              <button disabled={!csvFile} onClick={async () => { if (!csvFile) return; const r = await api.importCsv(csvFile); showToast(`Imported ${r.imported}`); setCsvImports((await api.getCsvImports()).imports); }} className="px-3 py-1.5 rounded-lg bg-sweet-btn text-white text-xs font-bold">Import</button>
            </div>
            {csvPreview && (
              <div className="bg-slate-50 p-2.5 rounded-xl text-xs">
                Format: <strong>{csvPreview.formatType}</strong> ({csvPreview.totalRows} rows)
              </div>
            )}
            {csvImports.map((imp) => (
              <div key={imp.id} className="text-xs bg-slate-50 p-2 rounded-lg flex justify-between">
                <span><strong>{imp.filename}</strong> ({imp.importedRows} imported)</span>
                <button onClick={async () => { await api.deleteCsvImport(imp.id); setCsvImports((p) => p.filter((x) => x.id !== imp.id)); }} className="text-rose-600"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
            <h3 className="text-sm font-extrabold text-[#0c1f57] flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-[#0a4bb5]" /> PEM Certificates
            </h3>
            <div className="flex gap-2">
              <input type="file" accept=".pem" onChange={(e) => setPemFile(e.target.files?.[0] || null)} className="text-xs flex-1" />
              <button disabled={!pemFile} onClick={async () => { if (!pemFile) return; const r = await api.uploadPem(pemFile); setPemCerts((p) => [r.certificate, ...p]); showToast('PEM stored securely'); }} className="px-3 py-1.5 rounded-lg bg-sweet-btn text-white text-xs font-bold">Upload PEM</button>
            </div>
            {pemCerts.map((c) => (
              <div key={c.id} className="text-xs bg-slate-50 p-2 rounded-lg flex justify-between">
                <span><strong>{c.name}</strong> ({c.keyType}) • {c.fingerprint}</span>
                <button onClick={async () => { await api.deletePem(c.id); setPemCerts((p) => p.filter((x) => x.id !== c.id)); }} className="text-rose-600"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const GoldCoinCampaignAdminBox: React.FC<{ showToast: (m: string) => void }> = ({ showToast }) => {
  const [campaign, setCampaign] = useState<any>(null);
  const [claims, setClaims] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.getAdminCampaign().then((r) => {
      if (r.campaign) setCampaign(r.campaign);
      setClaims(r.claims || []);
    }).catch(() => {});
  }, []);

  if (!campaign) return null;

  const handleSaveCampaign = async () => {
    setSaving(true);
    try {
      const r = await api.patchAdminCampaign(campaign);
      setCampaign(r.campaign);
      showToast('Gold Coin Campaign updated & synced!');
    } catch (err: any) {
      showToast(err.message || 'Failed to update campaign');
    } finally {
      setSaving(false);
    }
  };

  const handleClaimAction = async (id: string, status: 'Approved' | 'Rejected') => {
    try {
      const r = await api.actionCampaignClaim(id, status);
      setClaims((prev) => prev.map((c) => (c.id === id ? r.claim : c)));
      setCampaign((prev: any) => ({ ...prev, approved_couples: r.approvedCount }));
      showToast(`Claim ${status}`);
    } catch (err: any) {
      showToast(err.message || 'Failed to update claim');
    }
  };

  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-extrabold text-[#0c1f57]">First 10 Couples – Gold Coin Welcome Gift</h4>
          <p className="text-[11px] text-slate-500">
            Approved: <strong>{campaign.approved_couples || 0}</strong> / {campaign.max_couples || 10} couples
          </p>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={handleSaveCampaign}
          className="px-3.5 py-1.5 rounded-xl bg-sweet-btn text-white text-xs font-bold"
        >
          {saving ? 'Saving...' : 'Save Campaign'}
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
        <label className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl border border-amber-200 font-bold text-[#0c1f57] cursor-pointer">
          <input type="checkbox" checked={Boolean(campaign.active)} onChange={(e) => setCampaign({ ...campaign, active: e.target.checked ? 1 : 0 })} className="accent-[#ec0075]" />
          Campaign Active
        </label>
        <label className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl border border-amber-200 font-bold text-[#0c1f57] cursor-pointer">
          <input type="checkbox" checked={Boolean(campaign.show_popup)} onChange={(e) => setCampaign({ ...campaign, show_popup: e.target.checked ? 1 : 0 })} className="accent-[#ec0075]" />
          Show Welcome Gift Popup
        </label>
        <input value={campaign.title || ''} onChange={(e) => setCampaign({ ...campaign, title: e.target.value })} placeholder="Campaign Title" className="px-3 py-2 rounded-xl border border-slate-200 bg-white font-semibold" />
        <input type="number" min={1} max={100} value={campaign.max_couples || 10} onChange={(e) => setCampaign({ ...campaign, max_couples: Number(e.target.value) })} placeholder="Max Couples" className="px-3 py-2 rounded-xl border border-slate-200 bg-white font-semibold" />
        <textarea rows={2} value={campaign.subtitle || ''} onChange={(e) => setCampaign({ ...campaign, subtitle: e.target.value })} placeholder="Campaign Subtitle" className="md:col-span-2 px-3 py-2 rounded-xl border border-slate-200 bg-white font-semibold resize-none" />
      </div>
      {claims.length > 0 && (
        <div className="space-y-2 pt-2 border-t border-amber-200">
          <div className="text-xs font-extrabold text-[#0c1f57]">Submitted Couple Claims ({claims.length})</div>
          {claims.map((c) => (
            <div key={c.id} className="bg-white rounded-xl p-2.5 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <span className="font-extrabold text-[#0c1f57]">{c.couple_names}</span>
                <span className="text-[11px] text-slate-500 ml-2">ID: {c.member_id} • {c.marriage_date || 'Date N/A'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${c.status === 'Approved' ? 'bg-emerald-50 text-emerald-700' : c.status === 'Rejected' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700'}`}>
                  {c.status}
                </span>
                <button type="button" onClick={() => handleClaimAction(c.id, 'Approved')} className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[10px] font-bold">Approve</button>
                <button type="button" onClick={() => handleClaimAction(c.id, 'Rejected')} className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[10px] font-bold">Reject</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
