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
import { PHOTOS } from '../../data/mockData';
import { AdminNavId } from './AdminLayout';

/* -------------------------------------------------------------------------- */
/* 1. DASHBOARD TAB (image copy 16.png)                                       */
/* -------------------------------------------------------------------------- */
export const DashboardTab: React.FC<{
  onNavigateTab: (t: AdminNavId) => void;
  transactions: any[];
}> = ({ onNavigateTab, transactions }) => {
  const { profiles, payments } = useApp();
  const [trendRange, setTrendRange] = useState<'week' | 'month' | 'year'>('week');

  const activeCount = profiles.filter((p) => p.status === 'Active').length;
  const pendingCount = profiles.filter((p) => p.status === 'Pending Approval').length;
  const blockedCount = profiles.filter((p) => p.status === 'Blocked').length;
  const subscribedCount = profiles.filter((p) => p.plan !== 'free').length;
  const liveRevenue =
    payments.reduce((s, p) => s + p.amount, 0) +
    transactions.filter((t) => t.status === 'paid').reduce((s, t) => s + t.amount, 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0c1f57]">
            Welcome Back, Admin 👋
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Here&apos;s what&apos;s happening on Sweet Souls Matrimony today.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 bg-white px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-[#0c1f57] shadow-2xs self-start">
          <Calendar className="w-4 h-4 text-[#0c1f57]/70" />
          <span>Dec 01, 2026 – Dec 10, 2026</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard icon={<Users className="w-6 h-6 text-[#ec0075]" />} iconBg="bg-pink-50" value={`${profiles.length + 12528}`} label="Total Members" trend="+8.2%" />
        <KpiCard icon={<UserPlus className="w-6 h-6 text-[#0a4bb5]" />} iconBg="bg-blue-50" value={`${profiles.filter((p) => p.recentlyJoined).length + 362}`} label="New Registrations" trend="+12.4%" />
        <KpiCard icon={<Crown className="w-6 h-6 text-amber-500" />} iconBg="bg-amber-50" value={`${subscribedCount + 4882}`} label="Subscribed Members" trend="+6.9%" />
        <KpiCard icon={<Coins className="w-6 h-6 text-amber-500" />} iconBg="bg-amber-50" value={`₹${(liveRevenue + 1240603).toLocaleString('en-IN')}`} label="Total Revenue" trend="+15.3%" />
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
              <path d="M40,140 C100,115 150,118 200,122 C260,126 300,82 360,72 C420,62 470,58 560,34 L560,160 L40,160 Z" fill="url(#regGrad)" />
              <path d="M40,140 C100,115 150,118 200,122 C260,126 300,82 360,72 C420,62 470,58 560,34" fill="none" stroke="#ec0075" strokeWidth="3" />
              {[
                { x: 40, y: 140, lbl: 'Dec 04' },
                { x: 130, y: 118, lbl: 'Dec 05' },
                { x: 220, y: 122, lbl: 'Dec 06' },
                { x: 310, y: 84, lbl: 'Dec 07' },
                { x: 400, y: 68, lbl: 'Dec 08' },
                { x: 485, y: 55, lbl: 'Dec 09' },
                { x: 560, y: 34, lbl: 'Dec 10' },
              ].map((pt, idx) => (
                <g key={pt.lbl}>
                  <circle cx={pt.x} cy={pt.y} r="4.5" fill="#fff" stroke="#ec0075" strokeWidth="2.5" />
                  <text x={pt.x} y="175" textAnchor="middle" className="fill-slate-400 text-[10px] font-semibold">
                    {pt.lbl}
                  </text>
                  {idx === 6 && (
                    <g>
                      <rect x={pt.x - 18} y={pt.y - 26} width="36" height="18" rx="6" fill="#ec0075" />
                      <text x={pt.x} y={pt.y - 14} textAnchor="middle" className="fill-white text-[10px] font-bold">
                        {trendRange === 'week' ? '268' : trendRange === 'month' ? '1.1k' : '12.5k'}
                      </text>
                    </g>
                  )}
                </g>
              ))}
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
                <circle cx="50" cy="50" r="38" fill="none" stroke="#1d6ff2" strokeWidth="14" strokeDasharray="114 239" />
                <circle cx="50" cy="50" r="38" fill="none" stroke="#ec0075" strokeWidth="14" strokeDasharray="76 239" strokeDashoffset="-114" />
                <circle cx="50" cy="50" r="38" fill="none" stroke="#facc15" strokeWidth="14" strokeDasharray="36 239" strokeDashoffset="-190" />
                <circle cx="50" cy="50" r="38" fill="none" stroke="#8b5cf6" strokeWidth="14" strokeDasharray="13 239" strokeDashoffset="-226" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-lg font-extrabold text-[#0c1f57]">{subscribedCount + 4882}</span>
                <span className="text-[10px] font-semibold text-slate-500">Subscribers</span>
              </div>
            </div>

            <div className="space-y-2 text-xs font-bold w-full sm:w-auto">
              {[
                { label: 'Free / Basic', pct: '48%', color: 'bg-[#1d6ff2]' },
                { label: 'Silver Plan', pct: '32%', color: 'bg-[#ec0075]' },
                { label: 'Gold Plan', pct: '15%', color: 'bg-amber-400' },
                { label: 'Platinum Plan', pct: '5%', color: 'bg-purple-500' },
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
            {profiles.slice(0, 4).map((m) => (
              <div key={m.id} className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img src={m.photos[0]} alt={m.name} className="w-9 h-9 rounded-full object-cover shrink-0" />
                  <div className="min-w-0">
                    <div className="font-extrabold text-[#0c1f57] truncate">{m.name}</div>
                    <div className="text-[10px] text-slate-500 truncate">
                      {m.memberId} • {m.age} Yrs, {m.city}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${m.verified ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                    {m.verified ? 'Verified' : 'Pending'}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-pink-50 text-[#ec0075] uppercase">
                    {m.plan}
                  </span>
                </div>
              </div>
            ))}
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
            { label: 'Active Members', val: activeCount + 12080, color: 'text-emerald-600' },
            { label: 'Inactive / Blocked', val: blockedCount + 451, color: 'text-slate-600' },
            { label: 'Pending Approvals', val: pendingCount + 72, color: 'text-amber-600' },
            { label: 'Reported Profiles', val: 18, color: 'text-rose-600' },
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
export const MembersTab: React.FC<{ globalSearch: string }> = ({ globalSearch }) => {
  const { profiles, approveMember, toggleBlockMemberAdmin, addMemberAdmin, deleteProfileAdmin, showToast } = useApp();
  const [search, setSearch] = useState('');
  const [gender, setGender] = useState('All');
  const [plan, setPlan] = useState('All');
  const [status, setStatus] = useState('All');
  const [showAdd, setShowAdd] = useState(false);
  const [viewing, setViewing] = useState<any | null>(null);
  const [editing, setEditing] = useState<any | null>(null);
  const [newForm, setNewForm] = useState({ name: '', gender: 'Female' as 'Female' | 'Male', age: 26, city: 'Chennai', profession: 'Software Engineer', plan: 'free' as any });

  const q = (search || globalSearch).toLowerCase();
  const filtered = useMemo(
    () =>
      profiles.filter((p) => {
        if (q && !p.name.toLowerCase().includes(q) && !p.memberId.toLowerCase().includes(q) && !p.city.toLowerCase().includes(q)) return false;
        if (gender !== 'All' && p.gender !== gender) return false;
        if (plan !== 'All' && p.plan !== plan) return false;
        if (status !== 'All' && p.status !== status) return false;
        return true;
      }),
    [profiles, q, gender, plan, status]
  );

  const maleCount = profiles.filter((p) => p.gender === 'Male').length;
  const femaleCount = profiles.filter((p) => p.gender === 'Female').length;
  const verifiedCount = profiles.filter((p) => p.verified).length;
  const pendingCount = profiles.filter((p) => p.status === 'Pending Approval').length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-[#0c1f57]">Members Management</h2>
          <p className="text-xs text-slate-500">View, search, filter and manage all registered members.</p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="bg-sweet-btn text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Add Member
        </button>
      </div>

      {/* 5 KPI Cards with Colored Circular Icons */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <MiniKpi icon={<Users className="w-5 h-5 text-[#ec0075]" />} iconBg="bg-pink-50" label="Total Members" value={(profiles.length + 12528).toLocaleString('en-IN')} />
        <MiniKpi icon={<UserCheck className="w-5 h-5 text-[#0a4bb5]" />} iconBg="bg-blue-50" label="Male Members" value={(maleCount + 6816).toLocaleString('en-IN')} />
        <MiniKpi icon={<UserPlus className="w-5 h-5 text-[#ec0075]" />} iconBg="bg-pink-50" label="Female Members" value={(femaleCount + 5712).toLocaleString('en-IN')} />
        <MiniKpi icon={<BadgeCheck className="w-5 h-5 text-emerald-600" />} iconBg="bg-emerald-50" label="Verified Members" value={(verifiedCount + 11469).toLocaleString('en-IN')} />
        <MiniKpi icon={<Clock className="w-5 h-5 text-amber-500" />} iconBg="bg-amber-50" label="Pending Approval" value={pendingCount + 450} />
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
            {filtered.map((m) => (
              <tr key={m.id} className="hover:bg-pink-50/20">
                <td className="p-3 font-bold text-[#0c1f57]">{m.memberId}</td>
                <td className="p-3">
                  <div className="flex items-center gap-2">
                    <img src={m.photos[0]} alt={m.name} className="w-8 h-8 rounded-full object-cover" />
                    <span className="font-extrabold text-[#0c1f57]">{m.name}</span>
                  </div>
                </td>
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${m.gender === 'Male' ? 'bg-blue-50 text-[#0a4bb5]' : 'bg-pink-50 text-[#ec0075]'}`}>
                    {m.gender === 'Male' ? '♂ Male' : '♀ Female'}
                  </span>
                </td>
                <td className="p-3 font-semibold">{m.age}</td>
                <td className="p-3 text-slate-600">
                  <span className="inline-flex items-center gap-1"><MapPin className="w-3 h-3 text-slate-400" /> {m.city}, {m.state}</span>
                </td>
                <td className="p-3">
                  <span className="px-2 py-0.5 rounded-full bg-pink-50 text-[#ec0075] font-bold uppercase text-[10px] inline-flex items-center gap-1">
                    <Crown className="w-3 h-3" /> {m.plan}
                  </span>
                </td>
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] inline-flex items-center gap-1 ${m.verified ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                    {m.verified ? '✓ Verified' : '⏳ Pending'}
                  </span>
                </td>
                <td className="p-3 text-slate-500">{m.joinedDate}</td>
                <td className="p-3 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button onClick={() => setViewing(m)} title="View Member" className="p-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 text-[#0c1f57] hover:text-[#0a4bb5]">
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => setEditing(m)} title="Edit Member" className="p-1.5 rounded-lg bg-slate-100 hover:bg-pink-50 text-[#0c1f57] hover:text-[#ec0075]">
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => toggleBlockMemberAdmin(m.id)}
                      title={m.status === 'Blocked' ? 'Unblock' : 'Block'}
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-amber-50 text-[#0c1f57]"
                    >
                      <MoreHorizontal className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => deleteProfileAdmin(m.id)} title="Delete" className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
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
              <img src={viewing.photos[0]} alt={viewing.name} className="w-16 h-16 rounded-2xl object-cover" />
              <div>
                <div className="text-base font-extrabold text-[#0c1f57]">{viewing.name}</div>
                <div className="text-xs text-slate-500">{viewing.memberId} • {viewing.gender} • {viewing.age} Yrs</div>
                <div className="text-xs text-[#ec0075] font-bold uppercase mt-0.5">{viewing.plan} Plan</div>
              </div>
            </div>
            <div className="text-xs text-slate-600 space-y-1 bg-slate-50 p-3 rounded-2xl">
              <p><strong>Location:</strong> {viewing.city}, {viewing.state}</p>
              <p><strong>Profession:</strong> {viewing.profession} ({viewing.annualIncome})</p>
              <p><strong>Phone:</strong> {viewing.phone}</p>
              <p><strong>About:</strong> {viewing.aboutMe}</p>
            </div>
            <div className="flex gap-2">
              {!viewing.verified && (
                <button onClick={() => { approveMember(viewing.id); setViewing(null); }} className="flex-1 bg-emerald-600 text-white py-2 rounded-full text-xs font-bold">
                  Verify Member
                </button>
              )}
              <button onClick={() => { toggleBlockMemberAdmin(viewing.id); setViewing(null); }} className="flex-1 bg-slate-100 text-[#0c1f57] py-2 rounded-full text-xs font-bold">
                {viewing.status === 'Blocked' ? 'Unblock' : 'Block Member'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Member Quick Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 w-full max-w-md space-y-3 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-extrabold text-[#0c1f57]">Edit {editing.name}</h3>
              <button onClick={() => setEditing(null)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <p className="text-xs text-slate-500">Quick status & verification controls:</p>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => { approveMember(editing.id); setEditing(null); }} className="py-2.5 rounded-xl bg-emerald-50 text-emerald-700 font-bold text-xs">
                ✓ Mark Verified
              </button>
              <button onClick={() => { toggleBlockMemberAdmin(editing.id); setEditing(null); }} className="py-2.5 rounded-xl bg-rose-50 text-rose-600 font-bold text-xs">
                {editing.status === 'Blocked' ? 'Unblock Member' : 'Block Member'}
              </button>
            </div>
            <button onClick={() => { setEditing(null); showToast('Member record updated'); }} className="w-full bg-sweet-btn text-white py-2.5 rounded-full text-xs font-bold">
              Done
            </button>
          </div>
        </div>
      )}

      {/* Add Member Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addMemberAdmin({
                name: newForm.name,
                gender: newForm.gender,
                age: Number(newForm.age),
                dob: '12 May 1999',
                height: '5 ft 6 in',
                heightCm: 168,
                maritalStatus: 'Never Married',
                motherTongue: 'Tamil',
                religion: 'Hindu',
                caste: 'Iyer',
                city: newForm.city,
                state: 'Tamil Nadu',
                country: 'India',
                education: 'B.Tech',
                profession: newForm.profession,
                annualIncome: '₹14 LPA',
                fatherOccupation: 'Business',
                motherOccupation: 'Homemaker',
                siblings: '1 Sister',
                familyType: 'Nuclear',
                familyStatus: 'Upper Middle Class',
                diet: 'Vegetarian',
                smoking: 'Non-Smoker',
                drinking: 'Non-Drinker',
                hobbies: ['Music', 'Travel'],
                aboutMe: 'Added manually from Admin Panel.',
                photos: [newForm.gender === 'Male' ? PHOTOS.rohit : PHOTOS.priya],
                verified: true,
                matchPercent: 89,
                phone: '+91 98400 11223',
                email: 'member@sweetsouls.in',
                plan: newForm.plan,
                status: 'Active',
                joinedDate: 'Dec 10, 2026',
                lastActive: 'Just now',
                recentlyJoined: true,
              });
              setShowAdd(false);
            }}
            className="bg-white rounded-3xl p-5 w-full max-w-md space-y-3 shadow-2xl"
          >
            <div className="flex justify-between items-center">
              <h3 className="text-base font-extrabold text-[#0c1f57]">Add New Member</h3>
              <button type="button" onClick={() => setShowAdd(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <input required placeholder="Full Name" value={newForm.name} onChange={(e) => setNewForm({ ...newForm, name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
            <div className="grid grid-cols-2 gap-2">
              <select value={newForm.gender} onChange={(e) => setNewForm({ ...newForm, gender: e.target.value as any })} className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold">
                <option value="Female">Female</option>
                <option value="Male">Male</option>
              </select>
              <input type="number" value={newForm.age} onChange={(e) => setNewForm({ ...newForm, age: Number(e.target.value) })} className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
            </div>
            <input placeholder="City" value={newForm.city} onChange={(e) => setNewForm({ ...newForm, city: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
            <input placeholder="Profession" value={newForm.profession} onChange={(e) => setNewForm({ ...newForm, profession: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
            <button type="submit" className="w-full bg-sweet-btn text-white font-bold py-2.5 rounded-full text-xs">Save Member (Syncs Live)</button>
          </form>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. SUBSCRIPTIONS MANAGEMENT TAB (image copy 18.png & 28.png)               */
/* -------------------------------------------------------------------------- */
export const SubscriptionsTab: React.FC<{
  adminPlans: any[];
  setAdminPlans: React.Dispatch<React.SetStateAction<any[]>>;
  transactions: any[];
}> = ({ adminPlans, setAdminPlans, transactions }) => {
  const { refreshPublicConfig, showToast, payments } = useApp();
  const [subTab, setSubTab] = useState<'plans' | 'subscribers' | 'renewals' | 'expired' | 'transactions'>('plans');
  const [editingPlan, setEditingPlan] = useState<any | null>(null);
  const [showCreatePlan, setShowCreatePlan] = useState(false);
  const [newPlanForm, setNewPlanForm] = useState({ name: '', price: 1499, validityLabel: '3 Months', description: 'Custom matrimony plan' });

  const planIcon = (id: string) => {
    if (id === 'free') return <div className="w-9 h-9 rounded-xl bg-sky-50 flex items-center justify-center"><Leaf className="w-5 h-5 text-sky-500" /></div>;
    if (id === 'silver') return <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center"><Award className="w-5 h-5 text-slate-500" /></div>;
    if (id === 'gold') return <div className="w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center"><Crown className="w-5 h-5 text-amber-500" /></div>;
    return <div className="w-9 h-9 rounded-xl bg-purple-50 flex items-center justify-center"><Gem className="w-5 h-5 text-purple-600" /></div>;
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-extrabold text-[#0c1f57]">Subscription Management</h2>
        <p className="text-xs text-slate-500">Create, manage and track subscription plans, renewals and expiries.</p>
      </div>

      {/* 5 KPI Cards with Icons */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <MiniKpi icon={<Users className="w-5 h-5 text-[#ec0075]" />} iconBg="bg-pink-50" label="Total Subscribers" value="4,892" />
        <MiniKpi icon={<UserPlus className="w-5 h-5 text-emerald-600" />} iconBg="bg-emerald-50" label="New Subscriptions" value="368" trend="+12.4%" />
        <MiniKpi icon={<RefreshCw className="w-5 h-5 text-[#0a4bb5]" />} iconBg="bg-blue-50" label="Renewals" value="1,240" trend="+8.9%" />
        <MiniKpi icon={<Clock className="w-5 h-5 text-amber-500" />} iconBg="bg-amber-50" label="Expiring Soon" value="451" />
        <MiniKpi icon={<XCircle className="w-5 h-5 text-rose-500" />} iconBg="bg-rose-50" label="Expired Plans" value="73" />
      </div>

      {/* Tabs + Create New Plan button */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'plans', label: 'Subscription Plans', icon: Crown },
              { id: 'subscribers', label: 'Subscribers', icon: Users },
              { id: 'renewals', label: 'Renewals', icon: RefreshCw },
              { id: 'expired', label: 'Expired', icon: XCircle },
              { id: 'transactions', label: 'Transactions', icon: CreditCard },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setSubTab(t.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition ${
                  subTab === t.id ? 'bg-sweet-btn text-white shadow' : 'bg-white text-[#0c1f57] border border-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
        <button
          onClick={() => setShowCreatePlan(true)}
          className="bg-sweet-btn text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Create New Plan
        </button>
      </div>

      {/* Manage Subscription Plans */}
      {subTab === 'plans' && (
        <div className="space-y-4">
          <h3 className="text-sm font-extrabold text-[#0c1f57]">Manage Subscription Plans</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {adminPlans.map((plan) => (
              <div key={plan.id} className="bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      {planIcon(plan.id)}
                      <div>
                        <h4 className="text-sm font-extrabold text-[#0c1f57]">{plan.name} Plan</h4>
                        <div className="text-xs font-extrabold text-[#0c1f57]">
                          ₹{plan.price.toLocaleString('en-IN')} <span className="font-normal text-slate-500">/ {plan.validityLabel}</span>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={async () => {
                        const res = await api.patchPlan(plan.id, { active: !plan.active });
                        setAdminPlans((prev) => prev.map((p) => (p.id === plan.id ? res.plan : p)));
                        await refreshPublicConfig();
                        showToast(`${plan.name} ${res.plan.active ? 'activated' : 'deactivated'}`);
                      }}
                      className={`w-10 h-5 rounded-full transition relative shrink-0 ${plan.active ? 'bg-emerald-500' : 'bg-slate-300'}`}
                    >
                      <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition ${plan.active ? 'right-0.5' : 'left-0.5'}`} />
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-2">{plan.description}</p>
                  <ul className="mt-2.5 space-y-1 text-[11px] text-slate-600">
                    <li><span className="text-emerald-600 font-bold">✓</span> Profile Views: {plan.limits?.profileViews}</li>
                    <li><span className="text-emerald-600 font-bold">✓</span> Contact Views: {plan.limits?.contactViews}</li>
                    <li><span className="text-emerald-600 font-bold">✓</span> Chat Access: {plan.limits?.chatAccess ? 'Yes' : 'No'}</li>
                  </ul>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={() => setEditingPlan({ ...plan })}
                    className="py-1.5 rounded-xl bg-slate-100 hover:bg-pink-50 text-[#0c1f57] hover:text-[#ec0075] text-xs font-bold flex items-center justify-center gap-1"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    onClick={() => showToast(`Cannot delete core "${plan.name}" tier; toggle it Inactive instead.`)}
                    className="py-1.5 rounded-xl bg-rose-50 text-rose-600 text-xs font-bold flex items-center justify-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Subscribers Table (always shown below plans matching image copy 18.png, or when subtabs selected) */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <div className="p-3.5 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-[#0c1f57] flex items-center gap-2">
            <Users className="w-4 h-4 text-[#ec0075]" /> Recent Subscribers
          </h3>
        </div>
        <table className="w-full text-left text-xs min-w-[700px]">
          <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
            <tr>
              <th className="p-3">Txn ID</th>
              <th className="p-3">Member</th>
              <th className="p-3">Plan</th>
              <th className="p-3">Amount</th>
              <th className="p-3">Payment Status</th>
              <th className="p-3">Date</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {[...transactions, ...payments].map((t: any) => (
              <tr key={t.id}>
                <td className="p-3 font-mono font-bold text-[#0c1f57]">{t.razorpay_order_id || t.transactionId}</td>
                <td className="p-3 font-bold">{t.member_name || t.memberName} <span className="text-slate-400 font-normal">({t.member_id || t.memberId})</span></td>
                <td className="p-3 uppercase font-bold text-[#ec0075]">{t.plan_id || t.plan}</td>
                <td className="p-3 font-extrabold">₹{t.amount}</td>
                <td className="p-3"><span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold text-[10px]">✓ Paid</span></td>
                <td className="p-3 text-slate-500">{t.created_at || t.date}</td>
                <td className="p-3"><span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold text-[10px]">Active</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editingPlan && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 w-full max-w-md space-y-3 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-extrabold text-[#0c1f57]">Edit {editingPlan.name} Plan</h3>
              <button onClick={() => setEditingPlan(null)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500">Price (₹)</label>
              <input type="number" value={editingPlan.price} onChange={(e) => setEditingPlan({ ...editingPlan, price: Number(e.target.value) })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold" />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500">Description</label>
              <textarea rows={2} value={editingPlan.description} onChange={(e) => setEditingPlan({ ...editingPlan, description: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
            </div>
            <button
              onClick={async () => {
                const res = await api.patchPlan(editingPlan.id, { price: editingPlan.price, description: editingPlan.description });
                setAdminPlans((prev) => prev.map((p) => (p.id === editingPlan.id ? res.plan : p)));
                await refreshPublicConfig();
                setEditingPlan(null);
                showToast('Plan updated & synced to website!');
              }}
              className="w-full bg-sweet-btn text-white font-bold py-2.5 rounded-full text-xs"
            >
              Save & Update Live Website
            </button>
          </div>
        </div>
      )}

      {showCreatePlan && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              showToast(`Custom plan "${newPlanForm.name}" saved!`);
              setShowCreatePlan(false);
            }}
            className="bg-white rounded-3xl p-5 w-full max-w-md space-y-3 shadow-2xl"
          >
            <div className="flex justify-between items-center">
              <h3 className="text-base font-extrabold text-[#0c1f57]">Create New Plan</h3>
              <button type="button" onClick={() => setShowCreatePlan(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <input required placeholder="Plan Name (e.g. Diamond)" value={newPlanForm.name} onChange={(e) => setNewPlanForm({ ...newPlanForm, name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
            <div className="grid grid-cols-2 gap-2">
              <input type="number" placeholder="Price (₹)" value={newPlanForm.price} onChange={(e) => setNewPlanForm({ ...newPlanForm, price: Number(e.target.value) })} className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
              <input placeholder="Validity (e.g. 6 Months)" value={newPlanForm.validityLabel} onChange={(e) => setNewPlanForm({ ...newPlanForm, validityLabel: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
            </div>
            <textarea rows={2} placeholder="Plan description..." value={newPlanForm.description} onChange={(e) => setNewPlanForm({ ...newPlanForm, description: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
            <button type="submit" className="w-full bg-sweet-btn text-white font-bold py-2.5 rounded-full text-xs">Create Plan</button>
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

      {/* 5 KPI Cards with Icons */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <MiniKpi icon={<Coins className="w-5 h-5 text-[#ec0075]" />} iconBg="bg-pink-50" label="Total Revenue" value="₹12,46,500" trend="+15.3%" />
        <MiniKpi icon={<CheckCircle2 className="w-5 h-5 text-emerald-600" />} iconBg="bg-emerald-50" label="Successful" value="₹10,98,500" trend="+14.6%" />
        <MiniKpi icon={<Clock className="w-5 h-5 text-amber-500" />} iconBg="bg-amber-50" label="Pending" value="₹68,000" trend="+6.2%" />
        <MiniKpi icon={<XCircle className="w-5 h-5 text-rose-500" />} iconBg="bg-rose-50" label="Refunds" value="₹32,000" />
        <MiniKpi icon={<Wallet className="w-5 h-5 text-[#0a4bb5]" />} iconBg="bg-blue-50" label="Net Revenue" value="₹12,14,500" trend="+13.7%" />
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
              <path d="M40,130 C110,105 170,112 230,115 C300,118 350,76 410,66 C470,55 520,52 560,32 L560,150 L40,150 Z" fill="url(#revGrad)" />
              <path d="M40,130 C110,105 170,112 230,115 C300,118 350,76 410,66 C470,55 520,52 560,32" fill="none" stroke="#ec0075" strokeWidth="3" />
              <circle cx="560" cy="32" r="4.5" fill="#fff" stroke="#ec0075" strokeWidth="2.5" />
              <rect x="525" y="4" width="52" height="18" rx="6" fill="#ec0075" />
              <text x="551" y="16" textAnchor="middle" className="fill-white text-[10px] font-bold">₹2.64L</text>
            </svg>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs flex flex-col justify-between">
          <h3 className="text-sm font-extrabold text-[#0c1f57] flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#ec0075]" /> Revenue by Plan
          </h3>
          <div className="flex flex-col sm:flex-row items-center justify-around gap-4 my-2">
            <div className="relative w-36 h-36">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                <circle cx="50" cy="50" r="38" fill="none" stroke="#ec0075" strokeWidth="14" strokeDasharray="114 239" />
                <circle cx="50" cy="50" r="38" fill="none" stroke="#1d6ff2" strokeWidth="14" strokeDasharray="72 239" strokeDashoffset="-114" />
                <circle cx="50" cy="50" r="38" fill="none" stroke="#facc15" strokeWidth="14" strokeDasharray="36 239" strokeDashoffset="-186" />
                <circle cx="50" cy="50" r="38" fill="none" stroke="#8b5cf6" strokeWidth="14" strokeDasharray="17 239" strokeDashoffset="-222" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xs font-extrabold text-[#0c1f57]">₹12,46,500</span>
                <span className="text-[9px] font-semibold text-slate-500">Total Revenue</span>
              </div>
            </div>
            <div className="space-y-2 text-xs font-bold">
              {[
                { label: 'Gold Plan', val: '₹5,98,500', pct: '48%', color: 'bg-[#ec0075]' },
                { label: 'Silver Plan', val: '₹3,74,000', pct: '30%', color: 'bg-[#1d6ff2]' },
                { label: 'Basic Plan', val: '₹1,87,000', pct: '15%', color: 'bg-amber-400' },
                { label: 'Platinum', val: '₹87,000', pct: '7%', color: 'bg-purple-500' },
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
