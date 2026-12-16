import React, { useState } from 'react';
import {
  Award,
  BadgeCheck,
  BarChart3,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Crown,
  Download,
  Edit3,
  Eye,
  FileText,
  Filter,
  Gem,
  Heart,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  Leaf,
  List,
  MoreHorizontal,
  Plus,
  Save,
  Search,
  Send,
  ShieldBan,
  Star,
  Tag,
  Ticket,
  Trash2,
  Users,
  Video,
  X,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { MiniKpi } from './AdminCoreTabs';

/* -------------------------------------------------------------------------- */
/* 5. PLANS & OFFERS MANAGEMENT TAB (image copy 20.png & 30.png)              */
/* -------------------------------------------------------------------------- */
export const PlansOffersTab: React.FC<{
  adminPlans: any[];
  setAdminPlans: React.Dispatch<React.SetStateAction<any[]>>;
  offers: any[];
  setOffers: React.Dispatch<React.SetStateAction<any[]>>;
}> = ({ adminPlans, setAdminPlans, offers, setOffers }) => {
  const { refreshPublicConfig, showToast } = useApp();
  const [subTab, setSubTab] = useState<'plans' | 'offers' | 'coupons'>('plans');
  const [showCreate, setShowCreate] = useState(false);
  const [editingPlan, setEditingPlan] = useState<any | null>(null);
  const [form, setForm] = useState({ name: '', type: 'Coupon', discount: '20% OFF', applicable_on: 'All Plans', validity: 'Dec 10, 2026 - Jan 10, 2027' });

  const planIcon = (id: string) => {
    if (id === 'free') return <div className="w-9 h-9 rounded-xl bg-sky-50 flex items-center justify-center"><Leaf className="w-5 h-5 text-sky-500" /></div>;
    if (id === 'silver') return <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center"><Award className="w-5 h-5 text-slate-500" /></div>;
    if (id === 'gold') return <div className="w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center"><Crown className="w-5 h-5 text-amber-500" /></div>;
    return <div className="w-9 h-9 rounded-xl bg-purple-50 flex items-center justify-center"><Gem className="w-5 h-5 text-purple-600" /></div>;
  };

  const handleCreateOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.createOffer(form);
      setOffers((prev) => [res.offer, ...prev]);
      setShowCreate(false);
      setForm({ name: '', type: 'Coupon', discount: '20% OFF', applicable_on: 'All Plans', validity: 'Dec 10, 2026 - Jan 10, 2027' });
      showToast('Offer / Coupon created!');
    } catch (err: any) {
      showToast(err.message);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-extrabold text-[#0c1f57]">Plans & Offers Management</h2>
          <p className="text-xs text-slate-500">Create and manage subscription plans, special offers and coupon discounts.</p>
        </div>
        <button onClick={() => setEditingPlan({ id: 'gold', name: 'Gold', price: 1899, description: '' })} className="bg-sweet-btn text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow flex items-center gap-1.5">
          <Plus className="w-4 h-4" /> Create New Plan
        </button>
      </div>

      {/* 4 KPI Cards with Icons */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <MiniKpi icon={<Layers className="w-5 h-5 text-[#ec0075]" />} iconBg="bg-pink-50" label="Active Plans" value={adminPlans.filter((p) => p.active).length} />
        <MiniKpi icon={<Tag className="w-5 h-5 text-emerald-600" />} iconBg="bg-emerald-50" label="Active Offers" value={offers.filter((o) => o.type === 'Offer').length + 11} />
        <MiniKpi icon={<Ticket className="w-5 h-5 text-amber-500" />} iconBg="bg-amber-50" label="Coupon Codes" value={offers.filter((o) => o.type === 'Coupon').length + 25} />
        <MiniKpi icon={<Users className="w-5 h-5 text-purple-600" />} iconBg="bg-purple-50" label="Subscribed Members" value="4,892" />
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'plans', label: 'Subscription Plans', icon: Layers },
            { id: 'offers', label: 'Offers & Discounts', icon: Tag },
            { id: 'coupons', label: 'Coupon Codes', icon: Ticket },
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

      {subTab === 'plans' && (
        <div className="space-y-3">
          <h3 className="text-sm font-extrabold text-[#0c1f57] flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#ec0075]" /> Subscription Plans
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
            {adminPlans.map((p) => (
              <div key={p.id} className={`relative bg-white rounded-2xl p-4 border shadow-2xs flex flex-col justify-between space-y-3 ${p.mostPopular ? 'border-[#ec0075]' : 'border-slate-200'}`}>
                {p.mostPopular && (
                  <span className="absolute -top-2.5 right-3 bg-[#ec0075] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow">
                    Most Popular
                  </span>
                )}
                <div>
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex items-center gap-2.5">
                      {planIcon(p.id)}
                      <div>
                        <h4 className="font-extrabold text-sm text-[#0c1f57]">{p.name} Plan</h4>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                          {p.active ? '● Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-lg font-extrabold text-[#0c1f57] mt-2">
                    ₹{p.price} <span className="text-xs font-normal text-slate-500">/ {p.validityLabel}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">{p.description}</p>
                </div>
                <div className="grid grid-cols-3 gap-1.5 pt-1">
                  <button onClick={() => setEditingPlan({ ...p })} className="py-1.5 rounded-lg bg-slate-100 text-[#0c1f57] text-[11px] font-bold flex items-center justify-center gap-1">
                    <Edit3 className="w-3 h-3" /> Edit
                  </button>
                  <button onClick={() => showToast(`Toggle "${p.name}" inactive in Subscriptions`)} className="py-1.5 rounded-lg bg-rose-50 text-rose-600 text-[11px] font-bold flex items-center justify-center gap-1">
                    <Trash2 className="w-3 h-3" /> Delete
                  </button>
                  <button onClick={() => showToast(`${p.name}: ${p.limits?.profileViews} views`)} className="py-1.5 rounded-lg bg-slate-100 text-[#0c1f57] text-[11px] font-bold flex items-center justify-center gap-1">
                    <BarChart3 className="w-3 h-3" /> View
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Active Offers & Coupons Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <div className="p-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-extrabold text-[#0c1f57] flex items-center gap-2">
            <Tag className="w-4 h-4 text-[#ec0075]" /> Active Offers & Coupons
          </h3>
          <div className="flex gap-2">
            <button
              onClick={() => { setForm({ ...form, type: 'Offer' }); setShowCreate(true); }}
              className="px-3 py-1.5 rounded-xl bg-slate-100 text-[#0c1f57] text-xs font-bold flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Create Offer
            </button>
            <button
              onClick={() => { setForm({ ...form, type: 'Coupon' }); setShowCreate(true); }}
              className="px-3 py-1.5 rounded-xl bg-sweet-btn text-white text-xs font-bold flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Create Coupon
            </button>
          </div>
        </div>
        <table className="w-full text-left text-xs min-w-[680px]">
          <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
            <tr>
              <th className="p-3">Offer / Coupon Name</th>
              <th className="p-3">Type</th>
              <th className="p-3">Discount</th>
              <th className="p-3">Applicable On</th>
              <th className="p-3">Validity</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {offers
              .filter((o) => (subTab === 'coupons' ? o.type === 'Coupon' : subTab === 'offers' ? o.type === 'Offer' : true))
              .map((o) => (
                <tr key={o.id}>
                  <td className="p-3 font-extrabold text-[#0c1f57] flex items-center gap-2">
                    <Ticket className="w-4 h-4 text-[#ec0075]" /> {o.name}
                  </td>
                  <td className="p-3"><span className="px-2 py-0.5 rounded-full bg-pink-50 text-[#ec0075] font-bold text-[10px]">{o.type}</span></td>
                  <td className="p-3 font-bold">{o.discount}</td>
                  <td className="p-3 text-slate-600">{o.applicable_on}</td>
                  <td className="p-3 text-slate-500">{o.validity}</td>
                  <td className="p-3"><span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold text-[10px]">{o.status}</span></td>
                  <td className="p-3 text-right">
                    <button
                      onClick={async () => {
                        await api.deleteOffer(o.id);
                        setOffers((prev) => prev.filter((x) => x.id !== o.id));
                        showToast('Offer deleted');
                      }}
                      className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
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
            <input type="number" value={editingPlan.price} onChange={(e) => setEditingPlan({ ...editingPlan, price: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold" />
            <textarea rows={2} value={editingPlan.description} onChange={(e) => setEditingPlan({ ...editingPlan, description: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
            <button
              onClick={async () => {
                const res = await api.patchPlan(editingPlan.id, { price: editingPlan.price, description: editingPlan.description });
                setAdminPlans((prev) => prev.map((p) => (p.id === editingPlan.id ? res.plan : p)));
                await refreshPublicConfig();
                setEditingPlan(null);
                showToast('Plan updated & synced!');
              }}
              className="w-full bg-sweet-btn text-white font-bold py-2.5 rounded-full text-xs"
            >
              Save & Publish Live
            </button>
          </div>
        </div>
      )}

      {showCreate && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <form onSubmit={handleCreateOffer} className="bg-white rounded-3xl p-5 w-full max-w-md space-y-3 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-extrabold text-[#0c1f57]">Create {form.type}</h3>
              <button type="button" onClick={() => setShowCreate(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <input required placeholder="Code or Offer Name (e.g. SWEET25)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
            <div className="grid grid-cols-2 gap-2">
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold">
                <option value="Coupon">Coupon</option>
                <option value="Offer">Offer</option>
              </select>
              <input required placeholder="Discount (e.g. 25% OFF)" value={form.discount} onChange={(e) => setForm({ ...form, discount: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
            </div>
            <input placeholder="Applicable On" value={form.applicable_on} onChange={(e) => setForm({ ...form, applicable_on: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
            <button type="submit" className="w-full bg-sweet-btn text-white font-bold py-2.5 rounded-full text-xs">Create & Publish</button>
          </form>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 6. MATCHES & INTERESTS MANAGEMENT TAB (image copy 21.png & 31.png)         */
/* -------------------------------------------------------------------------- */
export const MatchesInterestsTab: React.FC = () => {
  const { profiles, interests, sendInterest, respondInterest, shortlistedIds, toggleShortlist } = useApp();
  const [subTab, setSubTab] = useState<'matches' | 'sent' | 'received' | 'accepted' | 'rejected' | 'shortlisted'>('matches');
  const [reqSideTab, setReqSideTab] = useState<'received' | 'sent'>('received');
  const [genderFilter, setGenderFilter] = useState<'All' | 'Female' | 'Male'>('All');

  const receivedReqs = interests.filter((i) => i.direction === 'received');
  const sentReqs = interests.filter((i) => i.direction === 'sent');
  const acceptedReqs = interests.filter((i) => i.status === 'accepted');

  const suggestedProfiles = profiles.filter((p) =>
    genderFilter === 'All' ? true : p.gender === genderFilter
  );

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-extrabold text-[#0c1f57]">Matches & Interests Management</h2>
        <p className="text-xs text-slate-500">View AI-based matches, sent/received interests and manage match preferences.</p>
      </div>

      {/* 5 KPI Cards with Colored Icons */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <MiniKpi icon={<Users className="w-5 h-5 text-[#ec0075]" />} iconBg="bg-pink-50" label="Total Members" value={profiles.length + 4880} />
        <MiniKpi icon={<Heart className="w-5 h-5 text-[#0a4bb5]" />} iconBg="bg-blue-50" label="Total Matches" value="3,468" />
        <MiniKpi icon={<Send className="w-5 h-5 text-emerald-600" />} iconBg="bg-emerald-50" label="Interests Sent" value={sentReqs.length + 1238} />
        <MiniKpi icon={<Download className="w-5 h-5 text-amber-500" />} iconBg="bg-amber-50" label="Interests Received" value={receivedReqs.length + 1082} />
        <MiniKpi icon={<CheckCircle2 className="w-5 h-5 text-purple-600" />} iconBg="bg-purple-50" label="Accepted Interests" value={acceptedReqs.length + 726} />
      </div>

      {/* Sub-tabs with Icons */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'matches', label: 'Matches', icon: Users },
            { id: 'sent', label: 'Sent Interests', icon: Send },
            { id: 'received', label: 'Received Interests', icon: Download },
            { id: 'accepted', label: 'Accepted', icon: CheckCircle2 },
            { id: 'rejected', label: 'Rejected', icon: XCircle },
            { id: 'shortlisted', label: 'Shortlisted', icon: Star },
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
        <div className="lg:col-span-7 bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold text-[#0c1f57] flex items-center gap-2">
              <Users className="w-4 h-4 text-[#ec0075]" />
              {subTab === 'shortlisted' ? `Shortlisted (${shortlistedIds.length})` : `Match Suggestions (${suggestedProfiles.length})`}
            </h3>
            <div className="flex items-center gap-2">
              <select
                value={genderFilter}
                onChange={(e) => setGenderFilter(e.target.value as any)}
                className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-bold"
              >
                <option value="All">All Members</option>
                <option value="Female">Brides (Girls)</option>
                <option value="Male">Grooms (Boys)</option>
              </select>
              <span className="px-3 py-1.5 rounded-xl bg-sweet-btn text-white text-xs font-bold inline-flex items-center gap-1">
                <Filter className="w-3 h-3" /> Filter
              </span>
            </div>
          </div>

          <div className="space-y-2.5">
            {(subTab === 'shortlisted' ? suggestedProfiles.filter((p) => shortlistedIds.includes(p.id)) : suggestedProfiles.slice(0, 6)).map((m) => (
              <div key={m.id} className="p-2.5 rounded-xl border border-slate-100 flex flex-wrap items-center justify-between gap-2 hover:bg-pink-50/20">
                <div className="flex items-center gap-3 min-w-0">
                  <img src={m.photos[0]} alt={m.name} className="w-11 h-11 rounded-full object-cover shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold text-[#0c1f57] truncate">{m.name} <span className="text-[10px] font-normal text-slate-400">({m.memberId})</span></div>
                    <div className="text-[11px] text-slate-500 truncate">{m.age} Yrs, {m.height} | {m.education} | {m.city}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-pink-50 text-[#ec0075] text-[11px] font-bold">♥ {m.matchPercent}% Match</span>
                  <button onClick={() => sendInterest(m.id)} className="px-2.5 py-1 rounded-lg border border-pink-200 text-[#ec0075] text-[11px] font-bold flex items-center gap-1 hover:bg-pink-50">
                    <Send className="w-3 h-3" /> Send Interest
                  </button>
                  <button onClick={() => toggleShortlist(m.id)} className="p-1 text-[#ec0075]">
                    <Star className={`w-4 h-4 ${shortlistedIds.includes(m.id) ? 'fill-[#ec0075]' : ''}`} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl p-4 border border-slate-200 flex flex-col justify-between space-y-3">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[#0c1f57] flex items-center gap-1.5">
                <Send className="w-4 h-4 text-[#ec0075]" /> Interests & Requests
              </h3>
              <div className="flex bg-slate-100 p-0.5 rounded-lg text-[11px] font-bold">
                <button onClick={() => setReqSideTab('received')} className={`px-2.5 py-1 rounded-md ${reqSideTab === 'received' ? 'bg-sweet-btn text-white' : 'text-slate-600'}`}>
                  Received ({receivedReqs.length})
                </button>
                <button onClick={() => setReqSideTab('sent')} className={`px-2.5 py-1 rounded-md ${reqSideTab === 'sent' ? 'bg-sweet-btn text-white' : 'text-slate-600'}`}>
                  Sent ({sentReqs.length})
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              {(reqSideTab === 'received' ? receivedReqs : sentReqs).map((req) => {
                const member = profiles.find((p) => p.id === req.profileId) || profiles[0];
                return (
                  <div key={req.id} className="p-2.5 rounded-xl border border-slate-100 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img src={member.photos[0]} alt={member.name} className="w-10 h-10 rounded-full object-cover shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-[#0c1f57] truncate">{member.name}</div>
                        <div className="text-[10px] text-slate-500">{member.age} Yrs, {member.city} • {req.timestamp}</div>
                      </div>
                    </div>
                    {req.status === 'pending' && reqSideTab === 'received' ? (
                      <div className="flex gap-1.5 shrink-0">
                        <button onClick={() => respondInterest(req.id, 'accepted')} className="px-2 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-[10px] font-bold flex items-center gap-0.5">
                          <Check className="w-3 h-3" /> Accept
                        </button>
                        <button onClick={() => respondInterest(req.id, 'declined')} className="px-2 py-1 rounded-lg bg-rose-50 text-rose-600 text-[10px] font-bold flex items-center gap-0.5">
                          <X className="w-3 h-3" /> Reject
                        </button>
                      </div>
                    ) : (
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                        {req.status}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <button
            onClick={() => setSubTab('received')}
            className="w-full py-2.5 rounded-xl bg-pink-50 text-[#ec0075] text-xs font-bold hover:bg-pink-100 transition"
          >
            View All Received Interests →
          </button>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 7. PROFILE MANAGEMENT TAB (image copy 22.png & 32.png)                     */
/* -------------------------------------------------------------------------- */
export const ProfilesManagementTab: React.FC = () => {
  const { profiles, approveMember, toggleBlockMemberAdmin, featureProfileAdmin, deleteProfileAdmin, showToast } = useApp();
  const [filterTab, setFilterTab] = useState<'all' | 'pending' | 'verified' | 'blocked' | 'featured'>('all');
  const [search, setSearch] = useState('');
  const [gender, setGender] = useState('All');
  const [plan, setPlan] = useState('All');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const list = profiles.filter((p) => {
    if (filterTab === 'pending' && p.status !== 'Pending Approval') return false;
    if (filterTab === 'verified' && !p.verified) return false;
    if (filterTab === 'blocked' && p.status !== 'Blocked') return false;
    if (filterTab === 'featured' && !p.highlighted) return false;
    if (search && !p.name.toLowerCase().includes(search.toLowerCase()) && !p.memberId.toLowerCase().includes(search.toLowerCase())) return false;
    if (gender !== 'All' && p.gender !== gender) return false;
    if (plan !== 'All' && p.plan !== plan) return false;
    return true;
  });

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-extrabold text-[#0c1f57]">Profile Management</h2>
        <p className="text-xs text-slate-500">View, verify, edit and manage member profiles, documents and activities.</p>
      </div>

      {/* 5 KPI Cards with Colored Icons */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <MiniKpi icon={<Users className="w-5 h-5 text-[#ec0075]" />} iconBg="bg-pink-50" label="Total Profiles" value={(profiles.length + 12528).toLocaleString('en-IN')} />
        <MiniKpi icon={<BadgeCheck className="w-5 h-5 text-emerald-600" />} iconBg="bg-emerald-50" label="Verified Profiles" value={(profiles.filter((p) => p.verified).length + 11469).toLocaleString('en-IN')} />
        <MiniKpi icon={<Clock className="w-5 h-5 text-amber-500" />} iconBg="bg-amber-50" label="Pending Verification" value={profiles.filter((p) => p.status === 'Pending Approval').length + 450} />
        <MiniKpi icon={<XCircle className="w-5 h-5 text-rose-500" />} iconBg="bg-rose-50" label="Blocked Profiles" value={profiles.filter((p) => p.status === 'Blocked').length + 236} />
        <MiniKpi icon={<Star className="w-5 h-5 text-purple-600" />} iconBg="bg-purple-50" label="Featured Profiles" value={profiles.filter((p) => p.highlighted).length + 370} />
      </div>

      {/* Sub-tabs + Add Profile */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'all', label: 'All Profiles', icon: Users },
              { id: 'pending', label: 'Pending Verification', icon: Clock },
              { id: 'verified', label: 'Verified', icon: CheckCircle2 },
              { id: 'blocked', label: 'Blocked', icon: ShieldBan },
              { id: 'featured', label: 'Featured', icon: Star },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setFilterTab(t.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 ${
                  filterTab === t.id ? 'bg-sweet-btn text-white shadow' : 'bg-white text-[#0c1f57] border border-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
        <button onClick={() => showToast('Use Members > + Add Member to onboard a new profile')} className="bg-sweet-btn text-white text-xs font-bold px-4 py-2 rounded-xl shadow flex items-center gap-1.5">
          <Plus className="w-4 h-4" /> Add Profile
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl p-3 border border-slate-200 flex flex-wrap items-center gap-2.5">
        <div className="flex-1 min-w-[180px] flex items-center bg-slate-50 rounded-xl px-3 py-2 border border-slate-200">
          <Search className="w-4 h-4 text-slate-400 mr-2" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by Name, Member ID..." className="w-full bg-transparent text-xs font-semibold focus:outline-none" />
        </div>
        <select value={gender} onChange={(e) => setGender(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold">
          <option value="All">Gender: All</option>
          <option value="Female">Female</option>
          <option value="Male">Male</option>
        </select>
        <select value={plan} onChange={(e) => setPlan(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold">
          <option value="All">Plan: All Plans</option>
          <option value="free">Free</option>
          <option value="silver">Silver</option>
          <option value="gold">Gold</option>
          <option value="platinum">Platinum</option>
        </select>
        <button onClick={() => { setSearch(''); setGender('All'); setPlan('All'); setFilterTab('all'); }} className="px-3 py-2 rounded-xl bg-slate-100 text-xs font-bold text-slate-600">
          Reset
        </button>
        <button className="px-3.5 py-2 rounded-xl bg-sweet-btn text-white text-xs font-bold inline-flex items-center gap-1.5">
          <Filter className="w-3.5 h-3.5" /> Apply Filter
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left text-xs min-w-[780px]">
          <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
            <tr>
              <th className="p-3">Member ID</th>
              <th className="p-3">Profile</th>
              <th className="p-3">Location</th>
              <th className="p-3">Verification</th>
              <th className="p-3">Featured</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {list.map((p) => (
              <tr key={p.id}>
                <td className="p-3 font-bold text-[#0c1f57]">{p.memberId}</td>
                <td className="p-3">
                  <div className="flex items-center gap-2.5">
                    <img src={p.photos[0]} alt={p.name} className="w-8 h-8 rounded-full object-cover" />
                    <div>
                      <div className="font-extrabold text-[#0c1f57] flex items-center gap-1">
                        {p.name} {p.verified && <BadgeCheck className="w-3.5 h-3.5 text-white fill-emerald-500" />}
                      </div>
                      <div className="text-[10px] text-slate-500">{p.gender} • {p.age} Yrs</div>
                    </div>
                  </div>
                </td>
                <td className="p-3 text-slate-600">{p.city}, {p.state}</td>
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${p.verified ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                    {p.verified ? '✓ Verified' : '⏳ Pending'}
                  </span>
                </td>
                <td className="p-3">
                  <button onClick={() => featureProfileAdmin(p.id)} className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${p.highlighted ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-500'}`}>
                    {p.highlighted ? '★ Featured' : 'Standard'}
                  </button>
                </td>
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${p.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                    {p.status}
                  </span>
                </td>
                <td className="p-3 text-right relative">
                  <div className="inline-flex items-center gap-1.5">
                    <button onClick={() => showToast(`Viewing ${p.name} (${p.memberId})`)} className="p-1.5 rounded-lg bg-slate-100 text-[#0c1f57]">
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => approveMember(p.id)} className="p-1.5 rounded-lg bg-slate-100 text-[#0c1f57]">
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => setOpenMenuId(openMenuId === p.id ? null : p.id)} className="p-1.5 rounded-lg bg-slate-100 text-[#0c1f57]">
                      <MoreHorizontal className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {openMenuId === p.id && (
                    <div className="absolute right-3 top-10 z-20 bg-white rounded-xl shadow-xl border border-slate-200 py-1 w-36 text-left">
                      <button onClick={() => { approveMember(p.id); setOpenMenuId(null); }} className="w-full px-3 py-1.5 hover:bg-emerald-50 text-emerald-700 font-bold text-[11px] flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Verify Profile
                      </button>
                      <button onClick={() => { toggleBlockMemberAdmin(p.id); setOpenMenuId(null); }} className="w-full px-3 py-1.5 hover:bg-amber-50 text-amber-700 font-bold text-[11px] flex items-center gap-1.5">
                        <ShieldBan className="w-3.5 h-3.5" /> {p.status === 'Blocked' ? 'Unblock' : 'Block Profile'}
                      </button>
                      <button onClick={() => { featureProfileAdmin(p.id); setOpenMenuId(null); }} className="w-full px-3 py-1.5 hover:bg-purple-50 text-purple-700 font-bold text-[11px] flex items-center gap-1.5">
                        <Star className="w-3.5 h-3.5" /> Feature Profile
                      </button>
                      <button onClick={() => { deleteProfileAdmin(p.id); setOpenMenuId(null); }} className="w-full px-3 py-1.5 hover:bg-rose-50 text-rose-600 font-bold text-[11px] flex items-center gap-1.5">
                        <Trash2 className="w-3.5 h-3.5" /> Delete Profile
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 8. CONTENT MANAGEMENT TAB + PARTIAL EDITOR (image copy 23.png & 33.png)    */
/* -------------------------------------------------------------------------- */
export const ContentManagementTab: React.FC<{
  sectionsList: any[];
  setSectionsList: React.Dispatch<React.SetStateAction<any[]>>;
}> = ({ sectionsList, setSectionsList }) => {
  const { refreshPublicConfig, showToast } = useApp();
  const [catTab, setCatTab] = useState<'all' | 'Static & Legal' | 'Home' | 'Onboarding & Entry' | 'Discovery'>('all');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'disabled'>('all');
  const [editing, setEditing] = useState<any | null>(null);
  const [draftFields, setDraftFields] = useState<Record<string, any>>({});

  const visibleSections = sectionsList.filter((s) => {
    if (catTab !== 'all' && s.category !== catTab) return false;
    if (search && !s.title.toLowerCase().includes(search.toLowerCase())) return false;
    if (statusFilter === 'active' && !s.enabled) return false;
    if (statusFilter === 'disabled' && s.enabled) return false;
    return true;
  });

  const saveField = async (fieldKey?: string) => {
    if (!editing) return;
    const payload = fieldKey ? { [fieldKey]: draftFields[fieldKey] } : draftFields;
    const res = await api.patchSection(editing.sectionKey, { fields: payload });
    setSectionsList((prev) => prev.map((s) => (s.sectionKey === editing.sectionKey ? res.section : s)));
    setEditing(res.section);
    setDraftFields(res.section.fields);
    await refreshPublicConfig();
    showToast(fieldKey ? `Updated "${fieldKey}" on live website!` : `Published "${editing.title}" to live website!`);
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-extrabold text-[#0c1f57]">Content Management</h2>
        <p className="text-xs text-slate-500">Manage website & app content, static pages, banners, FAQs, blogs and other information.</p>
      </div>

      {/* 6 KPI Cards with Colored Icons */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <MiniKpi icon={<FileText className="w-5 h-5 text-[#ec0075]" />} iconBg="bg-pink-50" label="All Sections" value={sectionsList.length} />
        <MiniKpi icon={<ImageIcon className="w-5 h-5 text-emerald-600" />} iconBg="bg-emerald-50" label="Banners" value={8} />
        <MiniKpi icon={<HelpCircle className="w-5 h-5 text-[#0a4bb5]" />} iconBg="bg-blue-50" label="FAQs" value={24} />
        <MiniKpi icon={<BookOpen className="w-5 h-5 text-amber-500" />} iconBg="bg-amber-50" label="Blog Posts" value={16} />
        <MiniKpi icon={<Video className="w-5 h-5 text-purple-600" />} iconBg="bg-purple-50" label="Videos" value={5} />
        <MiniKpi icon={<Layers className="w-5 h-5 text-[#ec0075]" />} iconBg="bg-pink-50" label="Other Content" value={10} />
      </div>

      {/* Sub-tabs with Icons */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'all', label: 'Pages', icon: FileText },
            { id: 'Home', label: 'Banners', icon: ImageIcon },
            { id: 'Static & Legal', label: 'FAQs & Legal', icon: HelpCircle },
            { id: 'Onboarding & Entry', label: 'Splash & Auth', icon: BookOpen },
            { id: 'Discovery', label: 'Masters / Lists', icon: List },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setCatTab(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 ${
                catTab === t.id ? 'bg-sweet-btn text-white shadow' : 'bg-white text-[#0c1f57] border border-slate-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Filter & + Add New Page bar */}
      <div className="bg-white rounded-2xl p-3 border border-slate-200 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="flex-1 min-w-[180px] flex items-center bg-slate-50 rounded-xl px-3 py-2 border border-slate-200">
            <Search className="w-4 h-4 text-slate-400 mr-2" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search pages by title..." className="w-full bg-transparent text-xs font-semibold focus:outline-none" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as any)} className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold">
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="disabled">Disabled</option>
          </select>
        </div>
        <button onClick={() => showToast('Select any section below to edit or add content')} className="bg-sweet-btn text-white text-xs font-bold px-4 py-2 rounded-xl shadow flex items-center gap-1.5">
          <Plus className="w-4 h-4" /> Add New Page
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
              <tr>
                <th className="p-3">Page Title</th>
                <th className="p-3">Category</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleSections.map((s) => (
                <tr key={s.sectionKey} className={editing?.sectionKey === s.sectionKey ? 'bg-pink-50/40' : ''}>
                  <td className="p-3">
                    <div className="font-extrabold text-[#0c1f57] flex items-center gap-2">
                      <FileText className="w-4 h-4 text-[#ec0075] shrink-0" />
                      <span>{s.title}</span>
                    </div>
                    <div className="text-[10px] text-slate-400 pl-6">Updated {s.updatedAt}</div>
                  </td>
                  <td className="p-3 text-slate-600">{s.category}</td>
                  <td className="p-3">
                    <button
                      onClick={async () => {
                        const res = await api.patchSection(s.sectionKey, { enabled: !s.enabled });
                        setSectionsList((prev) => prev.map((x) => (x.sectionKey === s.sectionKey ? res.section : x)));
                        await refreshPublicConfig();
                      }}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${s.enabled ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}
                    >
                      {s.enabled ? '✓ Active' : 'Disabled'}
                    </button>
                  </td>
                  <td className="p-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => { setEditing(s); setDraftFields({ ...s.fields }); }}
                        className="px-2 py-1 rounded-lg bg-slate-100 text-[#0c1f57] font-bold text-[11px] inline-flex items-center gap-1"
                      >
                        <Eye className="w-3 h-3" /> View
                      </button>
                      <button
                        onClick={() => { setEditing(s); setDraftFields({ ...s.fields }); }}
                        className="px-2 py-1 rounded-lg bg-pink-50 text-[#ec0075] font-bold text-[11px] inline-flex items-center gap-1"
                      >
                        <Edit3 className="w-3 h-3" /> Edit
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="lg:col-span-5">
          {editing ? (
            <div className="bg-white rounded-2xl p-4 border border-pink-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <div>
                  <h3 className="text-sm font-extrabold text-[#0c1f57]">Partial Editor: {editing.title}</h3>
                  <p className="text-[11px] text-slate-500">Edit individual fields — changes publish immediately to the website.</p>
                </div>
                <button onClick={() => setEditing(null)}><X className="w-4 h-4 text-slate-400" /></button>
              </div>
              {Object.entries(draftFields).map(([key, val]) => {
                const isImageField = /image|img|photo|banner|logo/i.test(key);
                return (
                  <div key={key} className="bg-slate-50 rounded-xl p-2.5 border border-slate-200/70 space-y-1.5">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-[11px] font-extrabold text-[#0c1f57]">{key}</span>
                      <button onClick={() => saveField(key)} className="text-[10px] font-bold text-[#ec0075] hover:underline flex items-center gap-1">
                        <Save className="w-3 h-3" /> Save Field
                      </button>
                    </div>
                    {isImageField && (
                      <div className="flex items-center gap-2.5 pb-1">
                        {String(val) && (
                          <img src={String(val)} alt={key} className="h-12 w-16 object-cover rounded-lg border border-slate-200 bg-white" />
                        )}
                        <label className="px-3 py-1.5 rounded-lg bg-white border border-pink-200 text-[11px] font-bold text-[#ec0075] cursor-pointer hover:bg-pink-50">
                          Upload Image
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              try {
                                const res = await api.uploadToS3(file);
                                const next = { ...draftFields, [key]: res.url };
                                setDraftFields(next);
                                await api.patchSection(editing.key, { fields: { [key]: res.url } });
                                await refreshPublicConfig();
                                showToast(`${key} uploaded & published live!`);
                              } catch (err: any) {
                                showToast(err.message || 'Image upload failed');
                              }
                            }}
                          />
                        </label>
                      </div>
                    )}
                    {typeof val === 'boolean' ? (
                      <input type="checkbox" checked={val} onChange={(e) => setDraftFields((f) => ({ ...f, [key]: e.target.checked }))} className="accent-[#ec0075]" />
                    ) : String(val).length > 60 ? (
                      <textarea rows={3} value={String(val)} onChange={(e) => setDraftFields((f) => ({ ...f, [key]: e.target.value }))} className="w-full bg-white px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs" />
                    ) : (
                      <input type="text" value={String(val)} onChange={(e) => setDraftFields((f) => ({ ...f, [key]: e.target.value }))} className="w-full bg-white px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs" />
                    )}
                  </div>
                );
              })}
              <button onClick={() => saveField()} className="w-full bg-sweet-btn text-white font-bold py-2.5 rounded-full text-xs">
                Save All & Publish Live
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-8 border border-dashed border-slate-300 text-center text-xs font-semibold text-slate-500">
              Click <strong>Edit</strong> on any page or section to update headings, text, or images live.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
