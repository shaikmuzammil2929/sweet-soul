import React, { useMemo, useState } from 'react';
import {
  Award,
  BadgeCheck,
  BarChart3,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  CreditCard,
  Crown,
  Download,
  Edit3,
  Eye,
  Filter,
  Gem,
  Image as ImageIcon,
  Layers,
  Leaf,
  MapPin,
  Megaphone,
  MoreHorizontal,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  Wallet,
  X,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { NEUTRAL_AVATAR_URL } from '../../components/NeutralAvatar';
import { AdminNavId } from './AdminLayout';

/* -------------------------------------------------------------------------- */
/* 1. DASHBOARD TAB (image copy 16.png)                                       */
/* -------------------------------------------------------------------------- */
export const DashboardTab: React.FC<{
  onNavigateTab: (t: AdminNavId) => void;
  transactions: any[];
  dbUsers: any[];
}> = ({ onNavigateTab, transactions, dbUsers }) => {
  const [trendRange, setTrendRange] = useState<'week' | 'month' | 'year'>('week');

  const activeCount = dbUsers.filter((u) => u.active).length;
  const pendingCount = dbUsers.filter((u) => !u.verifiedBadge).length;
  const blockedCount = dbUsers.filter((u) => !u.active).length;
  const subscribedCount = dbUsers.filter((u) => u.plan && u.plan !== 'free').length;
  const freeCount = dbUsers.filter((u) => !u.plan || u.plan === 'free').length;
  const silverCount = dbUsers.filter((u) => u.plan === 'silver').length;
  const goldCount = dbUsers.filter((u) => u.plan === 'gold').length;
  const platinumCount = dbUsers.filter((u) => u.plan === 'platinum').length;
  const totalUsers = dbUsers.length || 0;
  const pct = (n: number) => (totalUsers > 0 ? Math.round((n / totalUsers) * 100) : 0);
  const arc = (n: number) => (totalUsers > 0 ? Math.round((n / totalUsers) * 239) : 0);
  const freeArc = arc(freeCount);
  const silverArc = arc(silverCount);
  const goldArc = arc(goldCount);
  const platArc = arc(platinumCount);
  const liveRevenue = transactions
    .filter((t) => t.status === 'paid')
    .reduce((s, t) => s + Number(t.amount || 0), 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0c1f57]">
            Welcome Back, Admin 👋
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Live platform metrics from Sweet Souls SQLite database.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 bg-white px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-[#0c1f57] shadow-2xs self-start">
          <Calendar className="w-4 h-4 text-[#0c1f57]/70" />
          <span>Live Database</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard icon={<Users className="w-6 h-6 text-[#ec0075]" />} iconBg="bg-pink-50" value={`${dbUsers.length}`} label="Total Members" trend="Live" />
        <KpiCard icon={<UserPlus className="w-6 h-6 text-[#0a4bb5]" />} iconBg="bg-blue-50" value={`${activeCount}`} label="Active Users" trend="Live" />
        <KpiCard icon={<Crown className="w-6 h-6 text-amber-500" />} iconBg="bg-amber-50" value={`${subscribedCount}`} label="Subscribed Members" trend="Live" />
        <KpiCard icon={<Coins className="w-6 h-6 text-amber-500" />} iconBg="bg-amber-50" value={`₹${liveRevenue.toLocaleString('en-IN')}`} label="Total Revenue" trend="Live" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h3 className="text-sm font-extrabold text-[#0c1f57] flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#ec0075]" /> Registrations Trend
            </h3>
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-[11px] font-bold">
              {(['week', 'month', 'year'] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setTrendRange(r)}
                  className={`px-2.5 py-1 rounded-lg capitalize transition ${
                    trendRange === r ? 'bg-sweet-btn text-white shadow-xs' : 'text-slate-600'
                  }`}
                >
                  This {r}
                </button>
              ))}
            </div>
          </div>

          <div className="relative h-48 w-full">
            <svg viewBox="0 0 600 180" className="w-full h-full overflow-visible">
              <defs>
                <linearGradient id="regGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ec0075" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#ec0075" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              {[30, 70, 110, 150].map((y) => (
                <line key={y} x1="30" y1={y} x2="580" y2={y} stroke="#f1f5f9" strokeWidth="1" />
              ))}
              {totalUsers === 0 ? (
                <>
                  <line x1="40" y1="155" x2="560" y2="155" stroke="#ec0075" strokeWidth="2.5" strokeDasharray="4 4" />
                  <circle cx="560" cy="155" r="4.5" fill="#fff" stroke="#ec0075" strokeWidth="2.5" />
                  <rect x="542" y="128" width="36" height="18" rx="6" fill="#ec0075" />
                  <text x="560" y="140" textAnchor="middle" className="fill-white text-[10px] font-bold">0</text>
                </>
              ) : (
                <>
                  <path d="M40,140 C100,115 150,118 200,122 C260,126 300,82 360,72 C420,62 470,58 560,34 L560,160 L40,160 Z" fill="url(#regGrad)" />
                  <path d="M40,140 C100,115 150,118 200,122 C260,126 300,82 360,72 C420,62 470,58 560,34" fill="none" stroke="#ec0075" strokeWidth="3" />
                  <circle cx="560" cy="34" r="4.5" fill="#fff" stroke="#ec0075" strokeWidth="2.5" />
                  <rect x="542" y="8" width="36" height="18" rx="6" fill="#ec0075" />
                  <text x="560" y="20" textAnchor="middle" className="fill-white text-[10px] font-bold">{totalUsers}</text>
                </>
              )}
            </svg>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-2xs flex flex-col justify-between">
          <h3 className="text-sm font-extrabold text-[#0c1f57] flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#ec0075]" /> Membership Plans
          </h3>
          <div className="flex flex-col sm:flex-row items-center justify-around gap-4 my-3">
            <div className="relative w-36 h-36">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                <circle cx="50" cy="50" r="38" fill="none" stroke="#f1f5f9" strokeWidth="14" />
                {totalUsers > 0 && (
                  <>
                    <circle cx="50" cy="50" r="38" fill="none" stroke="#1d6ff2" strokeWidth="14" strokeDasharray={`${freeArc} 239`} />
                    <circle cx="50" cy="50" r="38" fill="none" stroke="#ec0075" strokeWidth="14" strokeDasharray={`${silverArc} 239`} strokeDashoffset={-freeArc} />
                    <circle cx="50" cy="50" r="38" fill="none" stroke="#facc15" strokeWidth="14" strokeDasharray={`${goldArc} 239`} strokeDashoffset={-(freeArc + silverArc)} />
                    <circle cx="50" cy="50" r="38" fill="none" stroke="#8b5cf6" strokeWidth="14" strokeDasharray={`${platArc} 239`} strokeDashoffset={-(freeArc + silverArc + goldArc)} />
                  </>
                )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-lg font-extrabold text-[#0c1f57]">{subscribedCount}</span>
                <span className="text-[10px] font-semibold text-slate-500">Subscribers</span>
              </div>
            </div>

            <div className="space-y-2 text-xs font-bold w-full sm:w-auto">
              {[
                { label: 'Free Soul', pct: `${pct(freeCount)}%`, color: 'bg-[#1d6ff2]' },
                { label: 'Silver Soul', pct: `${pct(silverCount)}%`, color: 'bg-[#ec0075]' },
                { label: 'Gold Soul', pct: `${pct(goldCount)}%`, color: 'bg-amber-400' },
                { label: 'Platinum Soul', pct: `${pct(platinumCount)}%`, color: 'bg-purple-500' },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between gap-4">
                  <span className="flex items-center gap-2 text-[#0c1f57]/80">
                    <span className={`w-2.5 h-2.5 rounded-full ${item.color}`} />
                    {item.label}
                  </span>
                  <span className="text-[#0c1f57]">{item.pct}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#0c1f57] flex items-center gap-2">
              <Users className="w-4 h-4 text-[#ec0075]" /> Recent Registrations
            </h3>
            <button onClick={() => onNavigateTab('members')} className="text-xs font-bold text-[#ec0075] hover:underline">
              View All →
            </button>
          </div>
          <div className="space-y-2.5">
            {dbUsers.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No registered users yet.</p>
            ) : (
              dbUsers.slice(0, 4).map((m) => (
                <div key={m.id} className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img src={m.avatarUrl || NEUTRAL_AVATAR_URL} alt={m.fullName} className="w-9 h-9 rounded-full object-cover shrink-0" />
                    <div className="min-w-0">
                      <div className="font-extrabold text-[#0c1f57] truncate">{m.fullName}</div>
                      <div className="text-[10px] text-slate-500 truncate">
                        {m.memberId} • {m.profile?.city || 'India'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${m.verifiedBadge ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                      {m.verifiedBadge ? 'Verified' : 'Pending'}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-pink-50 text-[#ec0075] uppercase">
                      {m.plan}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="lg:col-span-4 bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs space-y-3">
          <h3 className="text-sm font-extrabold text-[#0c1f57]">⚡ Quick Actions</h3>
          <div className="grid grid-cols-3 gap-2.5">
            {[
              { label: 'Add Member', icon: UserPlus, bg: 'bg-pink-50 text-[#ec0075]', tab: 'members' as AdminNavId },
              { label: 'Subscriptions', icon: Layers, bg: 'bg-blue-50 text-[#0a4bb5]', tab: 'subscriptions' as AdminNavId },
              { label: 'Send Notice', icon: Megaphone, bg: 'bg-amber-50 text-amber-600', tab: 'notifications' as AdminNavId },
              { label: 'Approve IDs', icon: CheckCircle2, bg: 'bg-emerald-50 text-emerald-600', tab: 'profile-approval' as AdminNavId },
              { label: 'Edit Content', icon: ImageIcon, bg: 'bg-purple-50 text-purple-600', tab: 'content' as AdminNavId },
              { label: 'Revenue', icon: BarChart3, bg: 'bg-sky-50 text-sky-600', tab: 'revenue' as AdminNavId },
            ].map((qa) => {
              const Icon = qa.icon;
              return (
                <button
                  key={qa.label}
                  onClick={() => onNavigateTab(qa.tab)}
                  className={`${qa.bg} rounded-xl p-3 flex flex-col items-center justify-center gap-1.5 hover:scale-[1.02] transition text-center`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-[11px] font-bold text-[#0c1f57] leading-tight">{qa.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-3 bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs space-y-2.5">
          <h3 className="text-sm font-extrabold text-[#0c1f57]">System Overview</h3>
          {[
            { label: 'Active Members', val: activeCount, color: 'text-emerald-600' },
            { label: 'Inactive / Blocked', val: blockedCount, color: 'text-slate-600' },
            { label: 'Pending Approvals', val: pendingCount, color: 'text-amber-600' },
            { label: 'Reported Profiles', val: 0, color: 'text-rose-600' },
          ].map((row) => (
            <div key={row.label} className="flex items-center justify-between text-xs py-1.5 border-b last:border-0 border-slate-100">
              <span className="font-semibold text-slate-600">{row.label}</span>
              <span className={`font-extrabold ${row.color}`}>{row.val.toLocaleString('en-IN')}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. MEMBERS MANAGEMENT TAB (image copy 17.png & 27.png)                     */
/* -------------------------------------------------------------------------- */
export const MembersTab: React.FC<{
  globalSearch: string;
  dbUsers: any[];
  setDbUsers: React.Dispatch<React.SetStateAction<any[]>>;
}> = ({ globalSearch, dbUsers, setDbUsers }) => {
  const { showToast, refreshMatchesFromDb, refreshCurrentUser } = useApp();
  const [search, setSearch] = useState('');
  const [gender, setGender] = useState('All');
  const [plan, setPlan] = useState('All');
  const [status, setStatus] = useState('All');
  const [viewing, setViewing] = useState<any | null>(null);
  const [editing, setEditing] = useState<any | null>(null);
  const [creating, setCreating] = useState<any | null>(null);

  const q = (search || globalSearch).toLowerCase();
  const filtered = useMemo(
    () =>
      dbUsers.filter((u) => {
        if (q && !u.fullName.toLowerCase().includes(q) && !u.memberId.toLowerCase().includes(q) && !(u.email || '').toLowerCase().includes(q) && !(u.phone || '').includes(q)) return false;
        if (gender !== 'All' && u.profile?.gender !== gender) return false;
        if (plan !== 'All' && u.plan !== plan) return false;
        if (status === 'Active' && !u.active) return false;
        if (status === 'Blocked' && u.active) return false;
        return true;
      }),
    [dbUsers, q, gender, plan, status]
  );

  const maleCount = dbUsers.filter((u) => u.profile?.gender === 'Male').length;
  const femaleCount = dbUsers.filter((u) => u.profile?.gender === 'Female').length;
  const verifiedCount = dbUsers.filter((u) => u.verifiedBadge).length;
  const pendingCount = dbUsers.filter((u) => !u.verifiedBadge).length;

  const handlePatchUser = async (userId: string, body: any, msg: string) => {
    try {
      const res = await api.patchAdminUser(userId, body);
      setDbUsers((prev) => prev.map((u) => (u.id === userId ? res.user : u)));
      refreshMatchesFromDb().catch(() => {});
      refreshCurrentUser().catch(() => {});
      showToast(msg);
    } catch (err: any) {
      showToast(err.message);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-[#0c1f57]">Members Management</h2>
          <p className="text-xs text-slate-500">Real registered users from SQLite database (edits sync live to website).</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setCreating({ fullName: '', email: '', phone: '', gender: 'Female', city: 'Hyderabad', caste: 'Reddy', education: 'B.Tech', occupation: 'Software Engineer', plan: 'free' })}
            className="bg-[#0a4bb5] text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Create Profile
          </button>
          <button
            onClick={() => {
              const csv = ['MemberID,Name,Email,Phone,Gender,City,Plan,Verified,Active', ...dbUsers.map((u) => `${u.memberId},${u.fullName},${u.email},${u.phone},${u.profile?.gender || ''},${u.profile?.city || ''},${u.plan},${u.verifiedBadge},${u.active}`)].join('\n');
              const a = document.createElement('a');
              a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
              a.download = 'sweet-souls-users.csv';
              a.click();
            }}
            className="bg-sweet-btn text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" /> Export Users CSV
          </button>
        </div>
      </div>

      {/* 5 KPI Cards (Real DB Counts starting at 0) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <MiniKpi icon={<Users className="w-5 h-5 text-[#ec0075]" />} iconBg="bg-pink-50" label="Total Members" value={dbUsers.length} />
        <MiniKpi icon={<UserCheck className="w-5 h-5 text-[#0a4bb5]" />} iconBg="bg-blue-50" label="Male Members" value={maleCount} />
        <MiniKpi icon={<UserPlus className="w-5 h-5 text-[#ec0075]" />} iconBg="bg-pink-50" label="Female Members" value={femaleCount} />
        <MiniKpi icon={<BadgeCheck className="w-5 h-5 text-emerald-600" />} iconBg="bg-emerald-50" label="Verified Members" value={verifiedCount} />
        <MiniKpi icon={<Clock className="w-5 h-5 text-amber-500" />} iconBg="bg-amber-50" label="Pending Approval" value={pendingCount} />
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl p-3 border border-slate-200 flex flex-wrap items-center gap-2.5">
        <div className="flex-1 min-w-[200px] flex items-center bg-slate-50 rounded-xl px-3 py-2 border border-slate-200">
          <Search className="w-4 h-4 text-slate-400 mr-2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Name, Member ID or Mobile..."
            className="w-full bg-transparent text-xs font-semibold focus:outline-none"
          />
        </div>
        <select value={gender} onChange={(e) => setGender(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-white">
          <option value="All">Gender: All</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
        </select>
        <select value={plan} onChange={(e) => setPlan(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-white">
          <option value="All">Plan: All Plans</option>
          <option value="free">Free</option>
          <option value="silver">Silver</option>
          <option value="gold">Gold</option>
          <option value="platinum">Platinum</option>
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-white">
          <option value="All">Status: All Status</option>
          <option value="Active">Active</option>
          <option value="Pending Approval">Pending Approval</option>
          <option value="Blocked">Blocked</option>
        </select>
        <button
          onClick={() => { setSearch(''); setGender('All'); setPlan('All'); setStatus('All'); }}
          className="px-3 py-2 rounded-xl bg-slate-100 text-xs font-bold text-slate-600"
        >
          Reset
        </button>
        <button className="px-3.5 py-2 rounded-xl bg-sweet-btn text-white text-xs font-bold flex items-center gap-1.5">
          <Filter className="w-3.5 h-3.5" /> Apply Filter
        </button>
      </div>

      {/* Responsive Table with Eye & Pencil Actions */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left text-xs min-w-[820px]">
          <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
            <tr>
              <th className="p-3">Member ID</th>
              <th className="p-3">Name</th>
              <th className="p-3">Gender</th>
              <th className="p-3">Age</th>
              <th className="p-3">Location</th>
              <th className="p-3">Plan</th>
              <th className="p-3">Status</th>
              <th className="p-3">Joined On</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={9} className="p-8 text-center text-slate-400">
                  No registered users yet. Register a user on the website to see them here!
                </td>
              </tr>
            ) : (
              filtered.map((u) => (
                <tr key={u.id} className="hover:bg-pink-50/20">
                  <td className="p-3 font-bold text-[#0c1f57]">{u.memberId}</td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <img src={u.avatarUrl || NEUTRAL_AVATAR_URL} alt={u.fullName} className="w-8 h-8 rounded-full object-cover" />
                      <div>
                        <div className="font-extrabold text-[#0c1f57]">{u.fullName}</div>
                        <div className="text-[10px] text-slate-400">{u.email || u.phone}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${u.profile?.gender === 'Male' ? 'bg-blue-50 text-[#0a4bb5]' : 'bg-pink-50 text-[#ec0075]'}`}>
                      {u.profile?.gender || 'Female'}
                    </span>
                  </td>
                  <td className="p-3 font-semibold">{u.profile?.dob || '—'}</td>
                  <td className="p-3 text-slate-600">{u.profile?.city || 'India'}</td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded-full bg-pink-50 text-[#ec0075] font-bold uppercase text-[10px]">{u.plan}</span>
                  </td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${u.verifiedBadge ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                      {u.verifiedBadge ? '✓ Verified' : 'Pending'}
                    </span>
                  </td>
                  <td className="p-3 text-slate-500">{u.createdAt}</td>
                  <td className="p-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button onClick={() => setViewing(u)} title="View Member" className="p-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 text-[#0c1f57]">
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => setEditing({ ...u, city: u.profile?.city || '', occupation: u.profile?.occupation || '' })} title="Edit Member" className="p-1.5 rounded-lg bg-slate-100 hover:bg-pink-50 text-[#0c1f57]">
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handlePatchUser(u.id, { active: !u.active }, u.active ? 'Account deactivated' : 'Account activated')}
                        className="px-2 py-1 rounded bg-slate-100 text-[10px] font-bold text-[#0c1f57]"
                      >
                        {u.active ? 'Block' : 'Unblock'}
                      </button>
                      <button
                        onClick={async () => {
                          if (!window.confirm(`Delete ${u.fullName}?`)) return;
                          await api.deleteAdminUser(u.id);
                          setDbUsers((prev) => prev.filter((x) => x.id !== u.id));
                          showToast('User deleted');
                        }}
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* View Member Modal */}
      {viewing && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 w-full max-w-md space-y-3 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-extrabold text-[#0c1f57]">Member Details</h3>
              <button onClick={() => setViewing(null)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <div className="flex items-center gap-3">
              <img src={viewing.avatarUrl || NEUTRAL_AVATAR_URL} alt={viewing.fullName} className="w-16 h-16 rounded-2xl object-cover" />
              <div>
                <div className="text-base font-extrabold text-[#0c1f57]">{viewing.fullName}</div>
                <div className="text-xs text-slate-500">{viewing.memberId} • {viewing.email || viewing.phone}</div>
                <div className="text-xs text-[#ec0075] font-bold uppercase mt-0.5">{viewing.plan}</div>
              </div>
            </div>
            <div className="text-xs text-slate-600 space-y-1 bg-slate-50 p-3 rounded-2xl">
              <p><strong>City:</strong> {viewing.profile?.city || '—'}</p>
              <p><strong>Occupation:</strong> {viewing.profile?.occupation || '—'}</p>
              <p><strong>Education:</strong> {viewing.profile?.education || '—'}</p>
              <p><strong>About:</strong> {viewing.profile?.aboutMe || '—'}</p>
            </div>
            <button onClick={() => { handlePatchUser(viewing.id, { verifiedBadge: !viewing.verifiedBadge }, 'Verification updated'); setViewing(null); }} className="w-full bg-emerald-600 text-white py-2 rounded-full text-xs font-bold">
              {viewing.verifiedBadge ? 'Remove Verification' : 'Verify Member'}
            </button>
          </div>
        </div>
      )}

      {/* Edit Member Modal */}
      {editing && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await handlePatchUser(
              editing.id,
              {
                fullName: editing.fullName,
                avatarUrl: editing.avatarUrl,
                plan: editing.plan,
                city: editing.city,
                occupation: editing.occupation,
              },
              'User updated in DB & live website!'
            );
            setEditing(null);
          }}
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-3xl p-5 w-full max-w-md space-y-3 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-extrabold text-[#0c1f57]">Edit {editing.fullName}</h3>
              <button type="button" onClick={() => setEditing(null)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <div className="flex items-center gap-3 bg-slate-50 p-2.5 rounded-2xl border border-slate-200">
              <img src={editing.avatarUrl || NEUTRAL_AVATAR_URL} alt={editing.fullName} className="w-12 h-12 rounded-xl object-cover" />
              <label className="px-3 py-1.5 rounded-xl bg-white border border-pink-200 text-xs font-bold text-[#ec0075] cursor-pointer hover:bg-pink-50">
                Upload Profile Photo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    try {
                      const res = await api.uploadToS3(file);
                      setEditing((prev: any) => ({ ...prev, avatarUrl: res.url }));
                      showToast('Photo uploaded! Click Save & Sync to apply.');
                    } catch (err: any) {
                      showToast(err.message || 'Upload failed');
                    }
                  }}
                />
              </label>
            </div>
            <input value={editing.fullName} onChange={(e) => setEditing({ ...editing, fullName: e.target.value })} placeholder="Full Name" className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
            <input value={editing.city} onChange={(e) => setEditing({ ...editing, city: e.target.value })} placeholder="City" className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
            <input value={editing.occupation} onChange={(e) => setEditing({ ...editing, occupation: e.target.value })} placeholder="Occupation" className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
            <select value={editing.plan} onChange={(e) => setEditing({ ...editing, plan: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold">
              <option value="free">Free Soul</option>
              <option value="silver">Silver Soul</option>
              <option value="gold">Gold Soul</option>
              <option value="platinum">Platinum Soul</option>
            </select>
            <button type="submit" className="w-full bg-sweet-btn text-white py-2.5 rounded-full text-xs font-bold">
              Save &amp; Sync to Website
            </button>
          </div>
        </form>
      )}
      {/* Create Member Modal */}
      {creating && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              const res = await api.createAdminUser(creating);
              setDbUsers((prev) => [res.user, ...prev]);
              refreshMatchesFromDb().catch(() => {});
              setCreating(null);
              showToast('Profile created & synced live to website and app!');
            } catch (err: any) {
              showToast(err.message || 'Failed to create profile');
            }
          }}
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-3xl p-5 w-full max-w-md space-y-2.5 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-extrabold text-[#0c1f57]">Create New Profile</h3>
              <button type="button" onClick={() => setCreating(null)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <input required value={creating.fullName} onChange={(e) => setCreating({ ...creating, fullName: e.target.value })} placeholder="Full Name *" className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
            <div className="grid grid-cols-2 gap-2">
              <input value={creating.email} onChange={(e) => setCreating({ ...creating, email: e.target.value })} placeholder="Email" className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
              <input value={creating.phone} onChange={(e) => setCreating({ ...creating, phone: e.target.value })} placeholder="Mobile" className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select value={creating.gender} onChange={(e) => setCreating({ ...creating, gender: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold">
                <option value="Female">Female</option>
                <option value="Male">Male</option>
              </select>
              <input value={creating.city} onChange={(e) => setCreating({ ...creating, city: e.target.value })} placeholder="City" className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input value={creating.caste} onChange={(e) => setCreating({ ...creating, caste: e.target.value })} placeholder="Caste" className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
              <input value={creating.occupation} onChange={(e) => setCreating({ ...creating, occupation: e.target.value })} placeholder="Occupation" className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
            </div>
            <button type="submit" className="w-full bg-sweet-btn text-white py-2.5 rounded-full text-xs font-bold">
              Create &amp; Publish Live
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. SUBSCRIPTIONS MANAGEMENT TAB (image copy 90.png)                        */
/* -------------------------------------------------------------------------- */
export const SubscriptionsTab: React.FC<{
  adminPlans: any[];
  setAdminPlans: React.Dispatch<React.SetStateAction<any[]>>;
  transactions: any[];
}> = ({ adminPlans, setAdminPlans, transactions }) => {
  const { refreshPublicConfig, showToast, payments } = useApp();
  const [subTab, setSubTab] = useState<'plans' | 'coupons' | 'renewals' | 'payments' | 'memberships'>('plans');
  const [searchPlan, setSearchPlan] = useState('');
  const [selectedPlanId, setSelectedPlanId] = useState<string>('gold');
  const [configTab, setConfigTab] = useState<'general' | 'limits' | 'features' | 'visibility'>('general');
  const [configDraft, setConfigDraft] = useState<any | null>(null);
  const [showCreatePlan, setShowCreatePlan] = useState(false);
  const [newPlanForm, setNewPlanForm] = useState({
    name: '',
    price: 5900,
    validityLabel: '3 Months',
    validityDays: 90,
    description: 'Custom matrimony membership plan',
    contactViews: 40,
    dailyMessages: 50,
    interests: 50,
    chatAccess: true,
    priorityVisibility: true,
    advancedSearch: false,
    horoscopeAccess: true,
    premiumBadge: true,
  });

  const activePlan =
    adminPlans.find((p) => p.id === selectedPlanId) ||
    adminPlans.find((p) => p.id === 'gold') ||
    adminPlans[0];

  React.useEffect(() => {
    if (activePlan) {
      setConfigDraft(JSON.parse(JSON.stringify(activePlan)));
    }
  }, [selectedPlanId, adminPlans.length]);

  const planIcon = (id: string) => {
    if (id === 'free') return <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center shrink-0"><Users className="w-4 h-4 text-slate-500" /></div>;
    if (id === 'gold') return <div className="w-7 h-7 rounded-lg bg-amber-50 flex items-center justify-center shrink-0"><Crown className="w-4 h-4 text-amber-500" /></div>;
    if (id === 'diamond') return <div className="w-7 h-7 rounded-lg bg-sky-50 flex items-center justify-center shrink-0"><Gem className="w-4 h-4 text-sky-500" /></div>;
    if (id === 'platinum') return <div className="w-7 h-7 rounded-lg bg-purple-50 flex items-center justify-center shrink-0"><Crown className="w-4 h-4 text-purple-600" /></div>;
    return <div className="w-7 h-7 rounded-lg bg-amber-50 flex items-center justify-center shrink-0"><Award className="w-4 h-4 text-amber-600" /></div>;
  };

  const filteredPlans = adminPlans.filter((p) =>
    !searchPlan.trim() || p.name.toLowerCase().includes(searchPlan.toLowerCase())
  );

  const activePlansCount = adminPlans.filter((p) => p.active).length;
  const inactivePlansCount = adminPlans.filter((p) => !p.active).length;
  const paidTxns = transactions.filter((t) => t.status === 'paid');
  const totalRevenue = paidTxns.reduce((s, t) => s + Number(t.amount || 0), 0);

  const handleSaveConfig = async () => {
    if (!configDraft) return;
    try {
      const res = await api.patchPlan(configDraft.id, {
        name: configDraft.name,
        price: Number(configDraft.price),
        originalPrice: Number(configDraft.originalPrice || 0),
        discountLabel: configDraft.discountLabel || '',
        validityLabel: configDraft.validityLabel,
        validityDays: Number(configDraft.validityDays || 90),
        description: configDraft.description,
        active: Boolean(configDraft.active),
        limits: configDraft.limits,
        benefits: configDraft.benefits,
        permissions: configDraft.permissions,
      });
      setAdminPlans((prev) => prev.map((p) => (p.id === configDraft.id ? res.plan : p)));
      await refreshPublicConfig();
      showToast(`${res.plan.name} saved & synced to live website!`);
    } catch (err: any) {
      showToast(err.message || 'Failed to update plan');
    }
  };

  const handleCreatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.createAdminPlan({
        name: newPlanForm.name,
        price: newPlanForm.price,
        validityLabel: newPlanForm.validityLabel,
        validityDays: newPlanForm.validityDays,
        description: newPlanForm.description,
        limits: {
          profileViews: 500,
          contactViews: newPlanForm.contactViews,
          interests: newPlanForm.interests,
          dailyMessages: newPlanForm.dailyMessages,
          chatAccess: newPlanForm.chatAccess,
          horoscopeAccess: newPlanForm.horoscopeAccess,
          profileHighlight: newPlanForm.priorityVisibility,
        },
        benefits: [
          `View ${newPlanForm.contactViews} Unique Mobile Numbers`,
          newPlanForm.chatAccess ? 'Direct Personal Chat Enabled' : 'Basic Profile Access',
          newPlanForm.priorityVisibility ? 'Priority Profile Visibility' : 'Standard Visibility',
        ],
        permissions: {
          profileCreation: true,
          photoUpload: true,
          profileViewing: true,
          mobileViewing: newPlanForm.contactViews > 0,
          personalChat: newPlanForm.chatAccess,
          priorityVisibility: newPlanForm.priorityVisibility,
          advancedSearch: newPlanForm.advancedSearch,
          shortlist: true,
          premiumBadge: newPlanForm.premiumBadge,
          matchingRecommendations: true,
          horoscopeAccess: newPlanForm.horoscopeAccess,
          voiceCall: false,
          videoCall: false,
        },
      });
      setAdminPlans((prev) => [...prev, res.plan]);
      setSelectedPlanId(res.plan.id);
      await refreshPublicConfig();
      setShowCreatePlan(false);
      showToast(`Plan "${res.plan.name}" created & published!`);
    } catch (err: any) {
      showToast(err.message || 'Failed to create plan');
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-extrabold text-[#0c1f57]">Subscription Management</h2>
        <p className="text-xs text-slate-500">Dynamically manage all 5 membership plans, pricing, mobile view limits, chat access &amp; visibility.</p>
      </div>

      {/* 6 KPI Cards (Live Zeroed Real Counts matching image copy 90.png) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        <MiniKpi icon={<Layers className="w-5 h-5 text-emerald-600" />} iconBg="bg-emerald-50" label="Active Plans" value={activePlansCount} />
        <MiniKpi icon={<XCircle className="w-5 h-5 text-rose-500" />} iconBg="bg-rose-50" label="Inactive Plans" value={inactivePlansCount} />
        <MiniKpi icon={<Users className="w-5 h-5 text-[#0a4bb5]" />} iconBg="bg-blue-50" label="Active Members" value={paidTxns.length} />
        <MiniKpi icon={<Clock className="w-5 h-5 text-amber-500" />} iconBg="bg-amber-50" label="Expired Members" value={0} />
        <MiniKpi icon={<UserCheck className="w-5 h-5 text-purple-600" />} iconBg="bg-purple-50" label="Free Members" value={0} />
        <MiniKpi icon={<Coins className="w-5 h-5 text-emerald-600" />} iconBg="bg-emerald-50" label="Total Revenue" value={`₹${totalRevenue.toLocaleString('en-IN')}`} />
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {(
          [
            { id: 'plans', label: 'Subscription Plans' },
            { id: 'coupons', label: 'Coupons & Promotions' },
            { id: 'renewals', label: 'Upgrades & Renewals' },
            { id: 'payments', label: 'Payments & Revenue' },
            { id: 'memberships', label: 'Memberships' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            onClick={() => setSubTab(t.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
              subTab === t.id ? 'bg-sweet-btn text-white shadow-xs' : 'bg-white text-[#0c1f57] border border-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Main 2-Column Plan Table + Right Configuration Drawer (image copy 90.png) */}
      {subTab === 'plans' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
          {/* Left: Manage Subscription Plans Table */}
          <div className="xl:col-span-8 bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
            <div className="p-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-[#0c1f57]">Manage Subscription Plans</h3>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  value={searchPlan}
                  onChange={(e) => setSearchPlan(e.target.value)}
                  placeholder="Search plan by name..."
                  className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold w-44"
                />
                <button
                  onClick={() => setShowCreatePlan(true)}
                  className="bg-sweet-btn text-white text-xs font-bold px-3.5 py-1.5 rounded-xl shadow flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Create Plan
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[680px]">
                <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-3">Plan Name</th>
                    <th className="p-3">Price</th>
                    <th className="p-3">Validity</th>
                    <th className="p-3">Mobile Views</th>
                    <th className="p-3">Daily Limits</th>
                    <th className="p-3">Chat</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPlans.map((plan) => {
                    const isSelected = activePlan?.id === plan.id;
                    const chatOn = plan.permissions?.personalChat ?? plan.limits?.chatAccess;
                    return (
                      <tr
                        key={plan.id}
                        onClick={() => setSelectedPlanId(plan.id)}
                        className={`cursor-pointer transition ${isSelected ? 'bg-pink-50/50' : 'hover:bg-slate-50'}`}
                      >
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            {planIcon(plan.id)}
                            <span className="font-extrabold text-[#0c1f57]">{plan.name}</span>
                          </div>
                        </td>
                        <td className="p-3 font-extrabold text-[#0c1f57]">₹{Number(plan.price).toLocaleString('en-IN')}</td>
                        <td className="p-3 text-slate-600 font-semibold">{plan.validityLabel}</td>
                        <td className="p-3 font-bold text-[#0c1f57]">
                          {Number(plan.limits?.contactViews || 0) >= 999 ? 'Unlimited' : plan.limits?.contactViews ?? 0}
                        </td>
                        <td className="p-3 text-slate-600 font-semibold">
                          {plan.limits?.interests ?? 10} / {plan.limits?.dailyMessages ?? 0}
                        </td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${chatOn ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                            {chatOn ? 'Enabled' : 'Disabled'}
                          </span>
                        </td>
                        <td className="p-3">
                          <button
                            type="button"
                            onClick={async (e) => {
                              e.stopPropagation();
                              const res = await api.patchPlan(plan.id, { active: !plan.active });
                              setAdminPlans((prev) => prev.map((p) => (p.id === plan.id ? res.plan : p)));
                              await refreshPublicConfig();
                              showToast(`${plan.name} ${res.plan.active ? 'Activated' : 'Deactivated'}`);
                            }}
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                              plan.active ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                            }`}
                          >
                            {plan.active ? 'Active' : 'Inactive'}
                          </button>
                        </td>
                        <td className="p-3 text-right whitespace-nowrap space-x-1" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() => setSelectedPlanId(plan.id)}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-pink-100 text-[#0c1f57] hover:text-[#ec0075]"
                            title="Edit Plan"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              const res = await api.duplicateAdminPlan(plan.id);
                              setAdminPlans((prev) => [...prev, res.plan]);
                              await refreshPublicConfig();
                              showToast(`Duplicated ${plan.name}`);
                            }}
                            className="p-1.5 rounded-lg bg-blue-50 text-[#0a4bb5]"
                            title="Duplicate Plan"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                          {plan.id !== 'free' && (
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await api.deleteAdminPlan(plan.id);
                                  setAdminPlans((prev) => prev.filter((p) => p.id !== plan.id));
                                  await refreshPublicConfig();
                                  showToast('Plan deleted');
                                } catch (err: any) {
                                  showToast(err.message);
                                }
                              }}
                              className="p-1.5 rounded-lg bg-rose-50 text-rose-600"
                              title="Delete Plan"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right: Plan Configuration Panel (image copy 90.png) */}
          {configDraft && (
            <div className="xl:col-span-4 bg-white rounded-2xl border border-slate-200 shadow-2xs p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-[#0c1f57]">
                  Plan Configuration <span className="text-[#ec0075]">({configDraft.name})</span>
                </h3>
              </div>

              <div className="grid grid-cols-4 gap-1 bg-slate-100 p-1 rounded-xl text-[10px] font-bold">
                {(
                  [
                    { id: 'general', label: 'General' },
                    { id: 'limits', label: 'Limits' },
                    { id: 'features', label: 'Access' },
                    { id: 'visibility', label: 'Visibility' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setConfigTab(t.id)}
                    className={`py-1.5 rounded-lg transition ${configTab === t.id ? 'bg-sweet-btn text-white shadow-xs' : 'text-slate-600'}`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {configTab === 'general' && (
                <div className="space-y-2.5 text-xs">
                  <div>
                    <label className="font-bold text-slate-600">Plan Name *</label>
                    <input
                      value={configDraft.name}
                      onChange={(e) => setConfigDraft({ ...configDraft, name: e.target.value })}
                      className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 font-bold"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="font-bold text-slate-600">Price (₹) *</label>
                      <input
                        type="number"
                        value={configDraft.price}
                        onChange={(e) => setConfigDraft({ ...configDraft, price: Number(e.target.value) })}
                        className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 font-bold"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-600">Validity *</label>
                      <input
                        value={configDraft.validityLabel}
                        onChange={(e) => setConfigDraft({ ...configDraft, validityLabel: e.target.value })}
                        className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 font-bold"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="font-bold text-slate-600">Description</label>
                    <textarea
                      rows={2}
                      value={configDraft.description}
                      onChange={(e) => setConfigDraft({ ...configDraft, description: e.target.value })}
                      className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 font-semibold"
                    />
                  </div>
                  <label className="flex items-center justify-between pt-1 cursor-pointer">
                    <span className="font-bold text-[#0c1f57]">Plan Active</span>
                    <input
                      type="checkbox"
                      checked={Boolean(configDraft.active)}
                      onChange={(e) => setConfigDraft({ ...configDraft, active: e.target.checked })}
                      className="w-4 h-4 accent-[#ec0075]"
                    />
                  </label>
                </div>
              )}

              {configTab === 'limits' && (
                <div className="space-y-2.5 text-xs">
                  <div>
                    <label className="font-bold text-slate-600">Unique Mobile Views Limit</label>
                    <input
                      type="number"
                      value={configDraft.limits?.contactViews ?? 0}
                      onChange={(e) =>
                        setConfigDraft({
                          ...configDraft,
                          limits: { ...configDraft.limits, contactViews: Number(e.target.value) },
                          permissions: { ...configDraft.permissions, mobileViewing: Number(e.target.value) > 0 },
                        })
                      }
                      className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 font-bold"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="font-bold text-slate-600">Daily Interests</label>
                      <input
                        type="number"
                        value={configDraft.limits?.interests ?? 0}
                        onChange={(e) =>
                          setConfigDraft({ ...configDraft, limits: { ...configDraft.limits, interests: Number(e.target.value) } })
                        }
                        className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 font-bold"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-600">Daily Messages</label>
                      <input
                        type="number"
                        value={configDraft.limits?.dailyMessages ?? 0}
                        onChange={(e) =>
                          setConfigDraft({ ...configDraft, limits: { ...configDraft.limits, dailyMessages: Number(e.target.value) } })
                        }
                        className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 font-bold"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="font-bold text-slate-600">Validity Days (for expiry)</label>
                    <input
                      type="number"
                      value={configDraft.validityDays ?? 90}
                      onChange={(e) => setConfigDraft({ ...configDraft, validityDays: Number(e.target.value) })}
                      className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 font-bold"
                    />
                  </div>
                </div>
              )}

              {configTab === 'features' && (
                <div className="space-y-2 text-xs">
                  {[
                    { key: 'personalChat', label: 'Enable Personal Chat', syncLimit: 'chatAccess' },
                    { key: 'mobileViewing', label: 'Enable Mobile Number Viewing' },
                    { key: 'advancedSearch', label: 'Advanced Profile Search' },
                    { key: 'horoscopeAccess', label: 'Horoscope Access', syncLimit: 'horoscopeAccess' },
                    { key: 'shortlist', label: 'Shortlist Profiles' },
                  ].map((item) => {
                    const checked = Boolean(configDraft.permissions?.[item.key]);
                    return (
                      <label key={item.key} className="flex items-center justify-between p-2 rounded-xl bg-slate-50 cursor-pointer">
                        <span className="font-bold text-[#0c1f57]">{item.label}</span>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            const val = e.target.checked;
                            setConfigDraft({
                              ...configDraft,
                              permissions: { ...configDraft.permissions, [item.key]: val },
                              limits: item.syncLimit ? { ...configDraft.limits, [item.syncLimit]: val } : configDraft.limits,
                            });
                          }}
                          className="w-4 h-4 accent-[#ec0075]"
                        />
                      </label>
                    );
                  })}
                  <p className="text-[10px] text-slate-400 pt-1">
                    Voice &amp; Video calling remain disabled until approved.
                  </p>
                </div>
              )}

              {configTab === 'visibility' && (
                <div className="space-y-2 text-xs">
                  {[
                    { key: 'priorityVisibility', label: 'Priority Profile Visibility', syncLimit: 'profileHighlight' },
                    { key: 'premiumBadge', label: 'Show Premium Membership Badge' },
                    { key: 'matchingRecommendations', label: 'Matching Recommendations' },
                    { key: 'profileCreation', label: 'Profile Creation & Photo Upload' },
                  ].map((item) => (
                    <label key={item.key} className="flex items-center justify-between p-2 rounded-xl bg-slate-50 cursor-pointer">
                      <span className="font-bold text-[#0c1f57]">{item.label}</span>
                      <input
                        type="checkbox"
                        checked={Boolean(configDraft.permissions?.[item.key])}
                        onChange={(e) => {
                          const val = e.target.checked;
                          setConfigDraft({
                            ...configDraft,
                            permissions: { ...configDraft.permissions, [item.key]: val },
                            limits: item.syncLimit ? { ...configDraft.limits, [item.syncLimit]: val } : configDraft.limits,
                          });
                        }}
                        className="w-4 h-4 accent-[#ec0075]"
                      />
                    </label>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => activePlan && setConfigDraft(JSON.parse(JSON.stringify(activePlan)))}
                  className="py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveConfig}
                  className="py-2 rounded-xl bg-sweet-btn text-white text-xs font-bold shadow"
                >
                  Save Changes
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Plan Controls & Features 12-Tile Grid (image copy 90.png) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
        <h3 className="text-sm font-extrabold text-[#0c1f57]">Plan Controls &amp; Features</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {[
            { title: 'Create / Edit Plans', sub: 'Add, update plan details', tab: 'general' as const },
            { title: 'Pricing & Validity', sub: 'Set prices & duration', tab: 'general' as const },
            { title: 'Mobile View Limits', sub: 'Configure contact views', tab: 'limits' as const },
            { title: 'Interest & Msg Limits', sub: 'Set daily quotas', tab: 'limits' as const },
            { title: 'Chat Access Control', sub: 'Enable or disable chat', tab: 'features' as const },
            { title: 'Profile Visibility', sub: 'Manage priority boosts', tab: 'visibility' as const },
            { title: 'Premium Badges', sub: 'Assign plan badges', tab: 'visibility' as const },
            { title: 'Horoscope Access', sub: 'Enable horoscope view', tab: 'features' as const },
            { title: 'Verified Access', sub: 'Allow verified profiles', tab: 'features' as const },
            { title: 'Coupons & Offers', sub: 'Discount management', tab: 'general' as const },
            { title: 'Upgrades & Renewals', sub: 'Manage plan upgrades', tab: 'general' as const },
            { title: 'Auto Expiry Lock', sub: 'Revert to Free on expiry', tab: 'visibility' as const },
          ].map((tile) => (
            <button
              key={tile.title}
              type="button"
              onClick={() => {
                setSubTab('plans');
                setConfigTab(tile.tab);
              }}
              className="text-left p-2.5 rounded-xl border border-slate-200 hover:border-[#ec0075] hover:bg-pink-50/30 transition"
            >
              <div className="text-xs font-extrabold text-[#0c1f57]">{tile.title}</div>
              <div className="text-[10px] text-slate-500 mt-0.5">{tile.sub}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Recent Subscribers / Transactions */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <div className="p-3.5 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-[#0c1f57] flex items-center gap-2">
            <Users className="w-4 h-4 text-[#ec0075]" /> Subscription Transactions ({transactions.length + payments.length})
          </h3>
        </div>
        <table className="w-full text-left text-xs min-w-[700px]">
          <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
            <tr>
              <th className="p-3">Txn ID</th>
              <th className="p-3">Member</th>
              <th className="p-3">Plan</th>
              <th className="p-3">Amount</th>
              <th className="p-3">Status</th>
              <th className="p-3">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {transactions.length === 0 && payments.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-6 text-center text-slate-400 font-semibold">
                  No subscription transactions recorded yet.
                </td>
              </tr>
            ) : (
              [...transactions, ...payments].map((t: any) => (
                <tr key={t.id}>
                  <td className="p-3 font-mono font-bold text-[#0c1f57]">{t.razorpay_order_id || t.transactionId}</td>
                  <td className="p-3 font-bold">{t.member_name || t.memberName}</td>
                  <td className="p-3 uppercase font-bold text-[#ec0075]">{t.plan_id || t.plan}</td>
                  <td className="p-3 font-extrabold">₹{t.amount}</td>
                  <td className="p-3"><span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold text-[10px]">{t.status}</span></td>
                  <td className="p-3 text-slate-500">{t.created_at || t.date}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create New Plan Modal */}
      {showCreatePlan && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <form onSubmit={handleCreatePlan} className="bg-white rounded-3xl p-5 w-full max-w-md space-y-3 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-extrabold text-[#0c1f57]">Create New Subscription Plan</h3>
              <button type="button" onClick={() => setShowCreatePlan(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <input required placeholder="Plan Name (e.g. Royal Prime)" value={newPlanForm.name} onChange={(e) => setNewPlanForm({ ...newPlanForm, name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
            <div className="grid grid-cols-2 gap-2">
              <input type="number" placeholder="Price (₹)" value={newPlanForm.price} onChange={(e) => setNewPlanForm({ ...newPlanForm, price: Number(e.target.value) })} className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
              <input placeholder="Validity (e.g. 3 Months)" value={newPlanForm.validityLabel} onChange={(e) => setNewPlanForm({ ...newPlanForm, validityLabel: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input type="number" placeholder="Mobile View Limit" value={newPlanForm.contactViews} onChange={(e) => setNewPlanForm({ ...newPlanForm, contactViews: Number(e.target.value) })} className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
              <input type="number" placeholder="Daily Message Limit" value={newPlanForm.dailyMessages} onChange={(e) => setNewPlanForm({ ...newPlanForm, dailyMessages: Number(e.target.value) })} className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <label className="flex items-center gap-2 font-bold"><input type="checkbox" checked={newPlanForm.chatAccess} onChange={(e) => setNewPlanForm({ ...newPlanForm, chatAccess: e.target.checked })} className="accent-[#ec0075]" /> Enable Chat</label>
              <label className="flex items-center gap-2 font-bold"><input type="checkbox" checked={newPlanForm.priorityVisibility} onChange={(e) => setNewPlanForm({ ...newPlanForm, priorityVisibility: e.target.checked })} className="accent-[#ec0075]" /> Priority Visibility</label>
            </div>
            <textarea rows={2} placeholder="Plan description..." value={newPlanForm.description} onChange={(e) => setNewPlanForm({ ...newPlanForm, description: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
            <button type="submit" className="w-full bg-sweet-btn text-white font-bold py-2.5 rounded-full text-xs">Save &amp; Publish Plan</button>
          </form>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. REVENUE & PAYMENT MANAGEMENT TAB (image copy 19.png & 29.png)           */
/* -------------------------------------------------------------------------- */
export const RevenueTab: React.FC<{
  transactions: any[];
  setTransactions: React.Dispatch<React.SetStateAction<any[]>>;
}> = ({ transactions, setTransactions }) => {
  const { payments, showToast } = useApp();
  const [filter, setFilter] = useState<'all' | 'paid' | 'created' | 'refunded'>('all');
  const [trendRange, setTrendRange] = useState<'week' | 'month' | 'year'>('week');
  const [dateRange, setDateRange] = useState('Dec 01, 2026 – Dec 10, 2026');
  const [showAddPay, setShowAddPay] = useState(false);
  const [manualPays, setManualPays] = useState<any[]>([]);
  const [payForm, setPayForm] = useState({ member: '', memberId: 'SS10522', plan: 'gold', amount: 1899, method: 'UPI' });

  const allRows = [
    ...manualPays,
    ...transactions.map((t) => ({
      id: t.id,
      txnId: t.razorpay_payment_id || t.razorpay_order_id,
      member: t.member_name,
      memberId: t.member_id,
      plan: t.plan_id,
      amount: t.amount,
      method: t.method || 'Razorpay',
      status: t.status,
      date: t.created_at,
      canRefund: t.status === 'paid' && Boolean(t.razorpay_payment_id),
    })),
    ...payments.map((p) => ({
      id: p.id,
      txnId: p.transactionId,
      member: p.memberName,
      memberId: p.memberId,
      plan: p.plan,
      amount: p.amount,
      method: p.method,
      status: p.status === 'Success' ? 'paid' : p.status.toLowerCase(),
      date: p.date,
      canRefund: false,
    })),
  ].filter((r) => (filter === 'all' ? true : r.status === filter));

  const exportCsv = () => {
    const csv = ['Txn ID,Member,Plan,Amount,Method,Status,Date', ...allRows.map((r) => `${r.txnId},${r.member},${r.plan},${r.amount},${r.method},${r.status},${r.date}`)].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'sweet-souls-revenue.csv';
    a.click();
    showToast('Revenue report exported');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-extrabold text-[#0c1f57]">Revenue & Payment Management</h2>
          <p className="text-xs text-slate-500">Track total revenue, Razorpay Test Mode transactions, invoices and refunds.</p>
        </div>
        <div className="inline-flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-[#0c1f57]">
          <Calendar className="w-3.5 h-3.5 text-[#ec0075]" />
          <select
            value={dateRange}
            onChange={(e) => {
              setDateRange(e.target.value);
              showToast(`Filtered revenue for ${e.target.value}`);
            }}
            className="bg-transparent focus:outline-none font-bold cursor-pointer"
          >
            <option>Dec 01, 2026 – Dec 10, 2026</option>
            <option>Last 7 Days</option>
            <option>This Month (Dec 2026)</option>
            <option>This Year (2026)</option>
          </select>
        </div>
      </div>

      {/* 5 KPI Cards with Icons (Zeroed Real Counts) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <MiniKpi icon={<Coins className="w-5 h-5 text-[#ec0075]" />} iconBg="bg-pink-50" label="Total Revenue" value={`₹${transactions.filter((t) => t.status === 'paid').reduce((s, t) => s + Number(t.amount || 0), 0).toLocaleString('en-IN')}`} />
        <MiniKpi icon={<CheckCircle2 className="w-5 h-5 text-emerald-600" />} iconBg="bg-emerald-50" label="Successful" value={`₹${transactions.filter((t) => t.status === 'paid').reduce((s, t) => s + Number(t.amount || 0), 0).toLocaleString('en-IN')}`} />
        <MiniKpi icon={<Clock className="w-5 h-5 text-amber-500" />} iconBg="bg-amber-50" label="Pending" value={`₹${transactions.filter((t) => t.status === 'created').reduce((s, t) => s + Number(t.amount || 0), 0).toLocaleString('en-IN')}`} />
        <MiniKpi icon={<XCircle className="w-5 h-5 text-rose-500" />} iconBg="bg-rose-50" label="Refunds" value={`₹${transactions.filter((t) => t.status === 'refunded').reduce((s, t) => s + Number(t.amount || 0), 0).toLocaleString('en-IN')}`} />
        <MiniKpi icon={<Wallet className="w-5 h-5 text-[#0a4bb5]" />} iconBg="bg-blue-50" label="Net Revenue" value={`₹${transactions.filter((t) => t.status === 'paid').reduce((s, t) => s + Number(t.amount || 0), 0).toLocaleString('en-IN')}`} />
      </div>

      {/* Revenue Trend + Revenue by Plan Pie/Donut Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-extrabold text-[#0c1f57] flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#ec0075]" /> Revenue Trend
            </h3>
            <div className="flex gap-1 bg-slate-100 p-1 rounded-xl text-[11px] font-bold">
              {(['week', 'month', 'year'] as const).map((r) => (
                <button key={r} onClick={() => setTrendRange(r)} className={`px-2.5 py-1 rounded-lg capitalize ${trendRange === r ? 'bg-sweet-btn text-white' : 'text-slate-600'}`}>
                  This {r}
                </button>
              ))}
            </div>
          </div>
          <div className="h-44 w-full">
            <svg viewBox="0 0 600 170" className="w-full h-full overflow-visible">
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ec0075" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#ec0075" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              {[30, 70, 110, 145].map((y) => (
                <line key={y} x1="30" y1={y} x2="580" y2={y} stroke="#f1f5f9" strokeWidth="1" />
              ))}
              {(() => {
                const paidTxns = transactions.filter((t) => t.status === 'paid');
                const paidRev = paidTxns.reduce((s, t) => s + Number(t.amount || 0), 0);
                return paidRev === 0 ? (
                  <>
                    <line x1="40" y1="145" x2="560" y2="145" stroke="#ec0075" strokeWidth="2.5" strokeDasharray="4 4" />
                    <circle cx="560" cy="145" r="4.5" fill="#fff" stroke="#ec0075" strokeWidth="2.5" />
                    <rect x="525" y="118" width="52" height="18" rx="6" fill="#ec0075" />
                    <text x="551" y="130" textAnchor="middle" className="fill-white text-[10px] font-bold">₹0</text>
                  </>
                ) : (
                  <>
                    <path d="M40,130 C110,105 170,112 230,115 C300,118 350,76 410,66 C470,55 520,52 560,32 L560,150 L40,150 Z" fill="url(#revGrad)" />
                    <path d="M40,130 C110,105 170,112 230,115 C300,118 350,76 410,66 C470,55 520,52 560,32" fill="none" stroke="#ec0075" strokeWidth="3" />
                    <circle cx="560" cy="32" r="4.5" fill="#fff" stroke="#ec0075" strokeWidth="2.5" />
                    <rect x="515" y="4" width="65" height="18" rx="6" fill="#ec0075" />
                    <text x="547" y="16" textAnchor="middle" className="fill-white text-[10px] font-bold">₹{paidRev.toLocaleString('en-IN')}</text>
                  </>
                );
              })()}
            </svg>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs flex flex-col justify-between">
          <h3 className="text-sm font-extrabold text-[#0c1f57] flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#ec0075]" /> Revenue by Plan
          </h3>
          {(() => {
            const paid = transactions.filter((t) => t.status === 'paid');
            const total = paid.reduce((s, t) => s + Number(t.amount || 0), 0);
            const sumPlan = (p: string) => paid.filter((t) => t.plan_id === p).reduce((s, t) => s + Number(t.amount || 0), 0);
            const gVal = sumPlan('gold');
            const sVal = sumPlan('silver');
            const pVal = sumPlan('platinum');
            const rPct = (v: number) => (total > 0 ? Math.round((v / total) * 100) : 0);
            const rArc = (v: number) => (total > 0 ? Math.round((v / total) * 239) : 0);
            const gA = rArc(gVal);
            const sA = rArc(sVal);
            const pA = rArc(pVal);
            return (
              <div className="flex flex-col sm:flex-row items-center justify-around gap-4 my-2">
                <div className="relative w-36 h-36">
                  <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                    <circle cx="50" cy="50" r="38" fill="none" stroke="#f1f5f9" strokeWidth="14" />
                    {total > 0 && (
                      <>
                        <circle cx="50" cy="50" r="38" fill="none" stroke="#ec0075" strokeWidth="14" strokeDasharray={`${gA} 239`} />
                        <circle cx="50" cy="50" r="38" fill="none" stroke="#1d6ff2" strokeWidth="14" strokeDasharray={`${sA} 239`} strokeDashoffset={-gA} />
                        <circle cx="50" cy="50" r="38" fill="none" stroke="#8b5cf6" strokeWidth="14" strokeDasharray={`${pA} 239`} strokeDashoffset={-(gA + sA)} />
                      </>
                    )}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-xs font-extrabold text-[#0c1f57]">₹{total.toLocaleString('en-IN')}</span>
                    <span className="text-[9px] font-semibold text-slate-500">Total Revenue</span>
                  </div>
                </div>
                <div className="space-y-2 text-xs font-bold">
                  {[
                    { label: 'Gold Soul', val: `₹${gVal.toLocaleString('en-IN')}`, pct: `${rPct(gVal)}%`, color: 'bg-[#ec0075]' },
                    { label: 'Silver Soul', val: `₹${sVal.toLocaleString('en-IN')}`, pct: `${rPct(sVal)}%`, color: 'bg-[#1d6ff2]' },
                    { label: 'Platinum Soul', val: `₹${pVal.toLocaleString('en-IN')}`, pct: `${rPct(pVal)}%`, color: 'bg-purple-500' },
                    { label: 'Free Soul', val: '₹0', pct: '0%', color: 'bg-amber-400' },
                  ].map((r) => (
                    <div key={r.label} className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-1.5 text-[#0c1f57]/80">
                        <span className={`w-2.5 h-2.5 rounded-full ${r.color}`} />
                        {r.label}
                      </span>
                      <span className="text-[#0c1f57]">{r.val} ({r.pct})</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}
        </div>
      </div>

      {/* Filter Pills + Export */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {(['all', 'paid', 'created', 'refunded'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold capitalize ${
                filter === f ? 'bg-sweet-btn text-white shadow' : 'bg-white text-[#0c1f57] border border-slate-200'
              }`}
            >
              {f === 'all' ? 'All Transactions' : f === 'paid' ? 'Successful' : f === 'created' ? 'Pending' : 'Refunded'}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={exportCsv} className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#0c1f57] flex items-center gap-1.5">
            <Download className="w-3.5 h-3.5 text-[#ec0075]" /> Export (Excel / CSV)
          </button>
          <button onClick={() => setShowAddPay(true)} className="px-3.5 py-2 rounded-xl bg-sweet-btn text-white text-xs font-bold flex items-center gap-1.5 shadow">
            <Plus className="w-3.5 h-3.5" /> Add Payment
          </button>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left text-xs min-w-[780px]">
          <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
            <tr>
              <th className="p-3">Txn / Order ID</th>
              <th className="p-3">Member</th>
              <th className="p-3">Plan</th>
              <th className="p-3">Amount</th>
              <th className="p-3">Payment Method</th>
              <th className="p-3">Status</th>
              <th className="p-3">Date</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {allRows.map((r) => (
              <tr key={r.id}>
                <td className="p-3 font-mono font-bold text-[#0c1f57]">{r.txnId}</td>
                <td className="p-3 font-bold">{r.member} <span className="text-slate-400 font-normal">({r.memberId})</span></td>
                <td className="p-3 uppercase font-bold text-[#ec0075]">{r.plan}</td>
                <td className="p-3 font-extrabold">₹{r.amount}</td>
                <td className="p-3 font-semibold">{r.method}</td>
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${r.status === 'paid' ? 'bg-emerald-50 text-emerald-700' : r.status === 'refunded' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700'}`}>
                    {r.status}
                  </span>
                </td>
                <td className="p-3 text-slate-500">{r.date}</td>
                <td className="p-3 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button onClick={() => showToast(`Invoice downloaded for ${r.txnId}`)} title="Download Invoice" className="p-1.5 rounded-lg bg-slate-100 text-[#0c1f57] hover:text-[#ec0075]">
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    {r.canRefund && (
                      <button
                        onClick={async () => {
                          const res = await api.refundPayment(r.id);
                          showToast(`Refund issued: ${res.refundId}`);
                          const p = await api.getAdminPayments();
                          setTransactions(p.transactions || []);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-600 font-bold text-[10px] inline-flex items-center gap-1"
                      >
                        <RotateCcw className="w-3 h-3" /> Refund
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showAddPay && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setManualPays((prev) => [
                {
                  id: `mpay-${Date.now()}`,
                  txnId: `TXN_SS_${Math.floor(995000 + Math.random() * 4000)}`,
                  member: payForm.member,
                  memberId: payForm.memberId,
                  plan: payForm.plan,
                  amount: Number(payForm.amount),
                  method: payForm.method,
                  status: 'paid',
                  date: '10 Dec 2026',
                  canRefund: false,
                },
                ...prev,
              ]);
              setShowAddPay(false);
              setPayForm({ member: '', memberId: 'SS10522', plan: 'gold', amount: 1899, method: 'UPI' });
              showToast('Manual payment recorded');
            }}
            className="bg-white rounded-3xl p-5 w-full max-w-md space-y-3 shadow-2xl"
          >
            <div className="flex justify-between items-center">
              <h3 className="text-base font-extrabold text-[#0c1f57]">Add Manual Payment</h3>
              <button type="button" onClick={() => setShowAddPay(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <input required placeholder="Member Name" value={payForm.member} onChange={(e) => setPayForm({ ...payForm, member: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
            <div className="grid grid-cols-2 gap-2">
              <select value={payForm.plan} onChange={(e) => setPayForm({ ...payForm, plan: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold">
                <option value="silver">Silver (₹999)</option>
                <option value="gold">Gold (₹1,899)</option>
                <option value="platinum">Platinum (₹2,999)</option>
              </select>
              <input type="number" required value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: Number(e.target.value) })} className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
            </div>
            <select value={payForm.method} onChange={(e) => setPayForm({ ...payForm, method: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold">
              <option value="UPI">UPI</option>
              <option value="Card">Credit / Debit Card</option>
              <option value="Net Banking">Net Banking</option>
              <option value="Cash">Cash / Bank Transfer</option>
            </select>
            <button type="submit" className="w-full bg-sweet-btn text-white font-bold py-2.5 rounded-full text-xs">Record Payment</button>
          </form>
        </div>
      )}
    </div>
  );
};

/* Shared Helpers */
const KpiCard: React.FC<{ icon: React.ReactNode; iconBg: string; value: string; label: string; trend: string }> = ({
  icon,
  iconBg,
  value,
  label,
  trend,
}) => (
  <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs flex items-center gap-3.5">
    <div className={`w-12 h-12 rounded-2xl ${iconBg} flex items-center justify-center shrink-0`}>{icon}</div>
    <div className="min-w-0">
      <div className="text-xl font-extrabold text-[#0c1f57] leading-tight truncate">{value}</div>
      <div className="text-xs font-semibold text-slate-500 truncate">{label}</div>
      <div className="text-[11px] font-bold text-emerald-600 mt-0.5">↑ {trend}</div>
    </div>
  </div>
);

export const MiniKpi: React.FC<{
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  iconBg?: string;
  trend?: string;
}> = ({ label, value, icon, iconBg = 'bg-pink-50', trend }) => (
  <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-2xs flex items-center gap-3">
    {icon && (
      <div className={`w-10 h-10 rounded-full ${iconBg} flex items-center justify-center shrink-0`}>
        {icon}
      </div>
    )}
    <div className="min-w-0">
      <div className="text-lg font-extrabold text-[#0c1f57] leading-tight truncate">{value}</div>
      <div className="text-[11px] font-semibold text-slate-500 truncate">{label}</div>
      {trend && <div className="text-[10px] font-bold text-emerald-600">↑ {trend}</div>}
    </div>
  </div>
);
