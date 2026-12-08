import React, { useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  BarChart3,
  CheckCircle2,
  Crown,
  Database,
  DollarSign,
  Download,
  HelpCircle,
  LayoutDashboard,
  Plus,
  Search,
  ShieldBan,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PHOTOS } from '../data/mockData';

type AdminTab = 'dashboard' | 'members' | 'plans' | 'payments' | 'masters' | 'support';

export const AdminPanelScreen: React.FC = () => {
  const {
    profiles,
    plans,
    updatePlan,
    payments,
    tickets,
    approveMember,
    toggleBlockMemberAdmin,
    addMemberAdmin,
    navigate,
    showToast,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>('dashboard');
  const [search, setSearch] = useState('');
  const [newName, setNewName] = useState('');
  const [newCity, setNewCity] = useState('Chennai');

  const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);
  const activeMembers = profiles.filter((p) => p.status === 'Active').length;
  const pendingMembers = profiles.filter((p) => p.status === 'Pending Approval').length;

  const filteredMembers = profiles.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.memberId.toLowerCase().includes(search.toLowerCase()) ||
      p.city.toLowerCase().includes(search.toLowerCase())
  );

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    addMemberAdmin({
      name: newName.trim(),
      gender: 'Female',
      age: 26,
      dob: '10 May 2000',
      height: '5 ft 5 in',
      heightCm: 165,
      maritalStatus: 'Never Married',
      motherTongue: 'Tamil',
      religion: 'Hindu',
      caste: 'Iyer',
      city: newCity,
      state: 'Tamil Nadu',
      country: 'India',
      education: 'B.Tech',
      profession: 'Software Engineer',
      annualIncome: '₹12 LPA',
      fatherOccupation: 'Business',
      motherOccupation: 'Homemaker',
      siblings: '1 Sister',
      familyType: 'Nuclear',
      familyStatus: 'Upper Middle Class',
      diet: 'Vegetarian',
      smoking: 'Non-Smoker',
      drinking: 'Non-Drinker',
      hobbies: ['Reading', 'Music'],
      aboutMe: 'Added via Admin Panel.',
      photos: [PHOTOS.priya],
      verified: true,
      matchPercent: 85,
      phone: '+91 98400 00000',
      email: 'member@sweetsouls.in',
      plan: 'free',
      status: 'Active',
      joinedDate: '08 Dec 2026',
      lastActive: 'Just now',
    });
    setNewName('');
  };

  const navItems: { id: AdminTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'members', label: 'Members', icon: Users },
    { id: 'plans', label: 'Plans', icon: Crown },
    { id: 'payments', label: 'Revenue', icon: DollarSign },
    { id: 'masters', label: 'Masters', icon: Database },
    { id: 'support', label: 'Support', icon: HelpCircle },
  ];

  return (
    <div className="min-h-[100dvh] bg-slate-50 flex flex-col">
      {/* Admin Top Bar */}
      <header className="bg-sweet-header text-white px-4 py-3 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('home')}
            className="p-2 rounded-full bg-white/15 hover:bg-white/25 transition"
            title="Back to Customer App"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="bg-white/95 px-3 py-1 rounded-full">
            <img src="/assets/logo.png" alt="Sweet Souls" className="h-7 w-auto" />
          </div>
          <span className="hidden sm:inline-block text-xs font-extrabold uppercase tracking-wider bg-white/20 px-2.5 py-1 rounded-full">
            Admin Panel
          </span>
        </div>

        <button
          onClick={() => navigate('home')}
          className="text-xs font-bold bg-white text-[#0c1f57] px-3.5 py-1.5 rounded-full shadow-sm"
        >
          Customer View
        </button>
      </header>

      {/* Admin Nav Pills */}
      <div className="bg-white border-b border-slate-200 px-4 py-2.5 flex gap-2 overflow-x-auto no-scrollbar">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition ${
                active
                  ? 'bg-sweet-btn text-white shadow-sm'
                  : 'bg-slate-100 text-[#0c1f57]/80 hover:bg-slate-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      <main className="flex-1 max-w-5xl w-full mx-auto p-4 space-y-4">
        {/* 4.1 Dashboard */}
        {tab === 'dashboard' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <StatCard label="Total Members" value={`${profiles.length + 1240}`} sub="Male 52% • Female 48%" />
              <StatCard label="Active / Pending" value={`${activeMembers} / ${pendingMembers}`} sub="Approval queue" />
              <StatCard label="Paid Subscribers" value="384" sub="Gold & Platinum 68%" />
              <StatCard label="Total Revenue" value={`₹${(totalRevenue + 485000).toLocaleString('en-IN')}`} sub="+18% this month" />
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-[#0c1f57] flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-[#ec0075]" /> Plan-wise Revenue Breakdown
                </h2>
                <span className="text-xs font-bold text-emerald-600">Dec 2026</span>
              </div>
              <div className="space-y-2.5">
                {[
                  { name: 'Gold (₹1,899)', pct: 58, amount: '₹2,84,850' },
                  { name: 'Platinum (₹2,999)', pct: 28, amount: '₹1,37,954' },
                  { name: 'Silver (₹999)', pct: 14, amount: '₹68,092' },
                ].map((row) => (
                  <div key={row.name} className="space-y-1">
                    <div className="flex justify-between text-xs font-bold text-[#0c1f57]">
                      <span>{row.name}</span>
                      <span>{row.amount}</span>
                    </div>
                    <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-sweet-btn rounded-full"
                        style={{ width: `${row.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 4.4 Member Management */}
        {tab === 'members' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="flex-1 bg-white rounded-xl px-3 py-2 border border-slate-200 flex items-center gap-2">
                <Search className="w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search member by name, ID, city..."
                  className="flex-1 text-xs font-semibold focus:outline-none"
                />
              </div>

              <form onSubmit={handleAddMember} className="flex gap-2">
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Add member name..."
                  className="bg-white rounded-xl px-3 py-2 border border-slate-200 text-xs font-semibold"
                />
                <button
                  type="submit"
                  className="bg-sweet-btn text-white px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </form>
            </div>

            <div className="space-y-2.5">
              {filteredMembers.map((m) => (
                <div
                  key={m.id}
                  className="bg-white rounded-2xl p-3 border border-slate-200 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <img src={m.photos[0]} alt={m.name} className="w-11 h-11 rounded-xl object-cover" />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-extrabold text-[#0c1f57]">{m.name}</span>
                        {m.verified && <BadgeCheck className="w-4 h-4 text-white fill-emerald-500" />}
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                          {m.memberId}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">
                        {m.city} • {m.profession} • Plan: <strong className="uppercase">{m.plan}</strong>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                        m.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-700'
                          : m.status === 'Pending Approval'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {m.status}
                    </span>
                    {m.status === 'Pending Approval' && (
                      <button
                        onClick={() => approveMember(m.id)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                      </button>
                    )}
                    <button
                      onClick={() => toggleBlockMemberAdmin(m.id)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold flex items-center gap-1 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <ShieldBan className="w-3.5 h-3.5" />
                      {m.status === 'Blocked' ? 'Unblock' : 'Block'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4.2 Subscription Management */}
        {tab === 'plans' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {plans.map((plan) => (
              <div key={plan.id} className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-extrabold text-[#0c1f57]">{plan.name}</h3>
                  <button
                    onClick={() => updatePlan(plan.id, { active: !plan.active })}
                    className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                      plan.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {plan.active ? 'Active' : 'Inactive'}
                  </button>
                </div>
                <p className="text-xs text-slate-500">{plan.description}</p>
                <div className="grid grid-cols-3 gap-2 pt-2 text-xs">
                  <div className="bg-slate-50 p-2 rounded-xl">
                    <span className="text-slate-400 block">Price</span>
                    <strong className="text-[#0c1f57]">₹{plan.price}</strong>
                  </div>
                  <div className="bg-slate-50 p-2 rounded-xl">
                    <span className="text-slate-400 block">Profile Views</span>
                    <strong className="text-[#0c1f57]">{plan.limits.profileViews}</strong>
                  </div>
                  <div className="bg-slate-50 p-2 rounded-xl">
                    <span className="text-slate-400 block">Contacts</span>
                    <strong className="text-[#0c1f57]">{plan.limits.contactViews}</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 4.3 Revenue & Payments */}
        {tab === 'payments' && (
          <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-[#0c1f57]">Recent Transactions</h2>
              <button
                onClick={() => showToast('Revenue report exported to CSV/PDF')}
                className="text-xs font-bold text-[#ec0075] flex items-center gap-1"
              >
                <Download className="w-3.5 h-3.5" /> Export Report
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {payments.map((p) => (
                <div key={p.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-extrabold text-[#0c1f57]">
                      {p.memberName} ({p.memberId})
                    </div>
                    <div className="text-slate-500">
                      {p.transactionId} • {p.method} • {p.date}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-extrabold text-emerald-600">₹{p.amount}</div>
                    <div className="text-[10px] font-bold uppercase text-slate-500">{p.plan}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4.5 Master Data */}
        {tab === 'masters' && (
          <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
            <h2 className="text-sm font-extrabold text-[#0c1f57]">Dropdown Masters & Content</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {[
                { title: 'Religions', items: 'Hindu, Christian, Muslim, Jain, Sikh' },
                { title: 'Mother Tongues', items: 'Tamil, Telugu, Kannada, Malayalam, Hindi, Marathi' },
                { title: 'Cities', items: 'Chennai, Bengaluru, Coimbatore, Hyderabad, Mumbai' },
                { title: 'Education Levels', items: 'B.E./B.Tech, MBA, M.Sc, MBBS, B.Des' },
              ].map((m) => (
                <div key={m.title} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="font-extrabold text-[#0c1f57]">{m.title}</div>
                  <div className="text-slate-600 mt-1">{m.items}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4.6 Support Tickets */}
        {tab === 'support' && (
          <div className="space-y-2.5">
            {tickets.map((t) => (
              <div key={t.id} className="bg-white rounded-2xl p-4 border border-slate-200 space-y-1">
                <div className="flex justify-between text-xs font-extrabold text-[#0c1f57]">
                  <span>
                    {t.id} — {t.subject}
                  </span>
                  <span className="text-[#ec0075]">{t.status}</span>
                </div>
                <p className="text-xs text-slate-600">{t.message}</p>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

const StatCard: React.FC<{ label: string; value: string; sub: string }> = ({
  label,
  value,
  sub,
}) => (
  <div className="bg-white rounded-2xl p-3.5 border border-slate-200 shadow-xs">
    <div className="text-[11px] font-bold text-slate-500">{label}</div>
    <div className="text-lg font-extrabold text-[#0c1f57] mt-0.5">{value}</div>
    <div className="text-[10px] font-semibold text-emerald-600 mt-0.5">{sub}</div>
  </div>
);
