import React, { useState } from 'react';
import {
  BadgeCheck,
  Check,
  CheckCircle2,
  Edit3,
  Eye,
  Heart,
  Plus,
  Save,
  Send,
  ShieldBan,
  Star,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { MiniKpi } from './AdminCoreTabs';

/* -------------------------------------------------------------------------- */
/* 5. PLANS & OFFERS MANAGEMENT TAB (image copy 20.png)                       */
/* -------------------------------------------------------------------------- */
export const PlansOffersTab: React.FC<{
  adminPlans: any[];
  setAdminPlans: React.Dispatch<React.SetStateAction<any[]>>;
  offers: any[];
  setOffers: React.Dispatch<React.SetStateAction<any[]>>;
}> = ({ adminPlans, offers, setOffers }) => {
  const { showToast } = useApp();
  const [subTab, setSubTab] = useState<'plans' | 'offers' | 'coupons'>('plans');
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: '', type: 'Coupon', discount: '20% OFF', applicable_on: 'All Plans', validity: 'Dec 10, 2026 - Jan 10, 2027' });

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
        <button onClick={() => setShowCreate(true)} className="bg-sweet-btn text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow flex items-center gap-1.5">
          <Plus className="w-4 h-4" /> Create Offer / Coupon
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <MiniKpi label="Active Plans" value={adminPlans.filter((p) => p.active).length} />
        <MiniKpi label="Active Offers" value={offers.filter((o) => o.type === 'Offer').length + 10} />
        <MiniKpi label="Coupon Codes" value={offers.filter((o) => o.type === 'Coupon').length + 25} />
        <MiniKpi label="Subscribed Members" value="4,892" />
      </div>

      <div className="flex flex-wrap gap-2">
        {(['plans', 'offers', 'coupons'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setSubTab(t)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold capitalize ${
              subTab === t ? 'bg-sweet-btn text-white shadow' : 'bg-white text-[#0c1f57] border border-slate-200'
            }`}
          >
            {t === 'plans' ? 'Subscription Plans' : t === 'offers' ? 'Offers & Discounts' : 'Coupon Codes'}
          </button>
        ))}
      </div>

      {subTab === 'plans' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {adminPlans.map((p) => (
            <div key={p.id} className={`bg-white rounded-2xl p-4 border shadow-2xs space-y-2 ${p.mostPopular ? 'border-[#ec0075]' : 'border-slate-200'}`}>
              <div className="flex justify-between items-center">
                <h3 className="font-extrabold text-sm text-[#0c1f57]">{p.name} Plan</h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                  {p.active ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div className="text-lg font-extrabold text-[#0c1f57]">₹{p.price} <span className="text-xs font-normal text-slate-500">/ {p.validityLabel}</span></div>
              <p className="text-[11px] text-slate-500">{p.description}</p>
            </div>
          ))}
        </div>
      )}

      {/* Active Offers & Coupons Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <div className="p-3.5 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-[#0c1f57] flex items-center gap-2">
            <Tag className="w-4 h-4 text-[#ec0075]" /> Active Offers & Coupons
          </h3>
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
                  <td className="p-3 font-extrabold text-[#0c1f57]">{o.name}</td>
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
                      className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {showCreate && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <form onSubmit={handleCreateOffer} className="bg-white rounded-3xl p-5 w-full max-w-md space-y-3 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-extrabold text-[#0c1f57]">Create Offer / Coupon</h3>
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
/* 6. MATCHES & INTERESTS MANAGEMENT TAB (image copy 21.png)                  */
/* -------------------------------------------------------------------------- */
export const MatchesInterestsTab: React.FC = () => {
  const { profiles, interests, sendInterest, respondInterest, shortlistedIds, toggleShortlist } = useApp();
  const [subTab, setSubTab] = useState<'matches' | 'sent' | 'received' | 'accepted' | 'shortlisted'>('matches');
  const [reqSideTab, setReqSideTab] = useState<'received' | 'sent'>('received');

  const receivedReqs = interests.filter((i) => i.direction === 'received');
  const sentReqs = interests.filter((i) => i.direction === 'sent');
  const acceptedReqs = interests.filter((i) => i.status === 'accepted');

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-extrabold text-[#0c1f57]">Matches & Interests Management</h2>
        <p className="text-xs text-slate-500">Live match suggestions, sent/received interests synced directly with the website.</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <MiniKpi label="Total Members" value={profiles.length + 4880} />
        <MiniKpi label="Total Matches" value="3,468" />
        <MiniKpi label="Interests Sent" value={sentReqs.length + 1238} />
        <MiniKpi label="Interests Received" value={receivedReqs.length + 1082} />
        <MiniKpi label="Accepted Interests" value={acceptedReqs.length + 726} />
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'matches', label: 'Matches' },
            { id: 'sent', label: 'Sent Interests' },
            { id: 'received', label: 'Received Interests' },
            { id: 'accepted', label: 'Accepted' },
            { id: 'shortlisted', label: 'Shortlisted' },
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Match Suggestions */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
          <h3 className="text-sm font-extrabold text-[#0c1f57]">
            {subTab === 'shortlisted' ? `Shortlisted (${shortlistedIds.length})` : `Match Suggestions (${profiles.length})`}
          </h3>
          <div className="space-y-2.5">
            {(subTab === 'shortlisted' ? profiles.filter((p) => shortlistedIds.includes(p.id)) : profiles.slice(0, 6)).map((m) => (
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

        {/* Right: Interests & Requests */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#0c1f57]">Interests & Requests</h3>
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
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 7. PROFILE MANAGEMENT TAB (image copy 22.png)                              */
/* -------------------------------------------------------------------------- */
export const ProfilesManagementTab: React.FC = () => {
  const { profiles, approveMember, toggleBlockMemberAdmin, featureProfileAdmin, deleteProfileAdmin } = useApp();
  const [filterTab, setFilterTab] = useState<'all' | 'pending' | 'verified' | 'blocked' | 'featured'>('all');

  const list = profiles.filter((p) => {
    if (filterTab === 'pending') return p.status === 'Pending Approval';
    if (filterTab === 'verified') return p.verified;
    if (filterTab === 'blocked') return p.status === 'Blocked';
    if (filterTab === 'featured') return p.highlighted;
    return true;
  });

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-extrabold text-[#0c1f57]">Profile Management</h2>
        <p className="text-xs text-slate-500">View, verify, edit, feature and moderate member profiles (changes sync live to website).</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <MiniKpi label="Total Profiles" value={profiles.length + 12528} />
        <MiniKpi label="Verified Profiles" value={profiles.filter((p) => p.verified).length + 11469} />
        <MiniKpi label="Pending Verification" value={profiles.filter((p) => p.status === 'Pending Approval').length + 450} />
        <MiniKpi label="Blocked Profiles" value={profiles.filter((p) => p.status === 'Blocked').length + 236} />
        <MiniKpi label="Featured Profiles" value={profiles.filter((p) => p.highlighted).length + 370} />
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'all', label: 'All Profiles' },
            { id: 'pending', label: 'Pending Verification' },
            { id: 'verified', label: 'Verified' },
            { id: 'blocked', label: 'Blocked' },
            { id: 'featured', label: 'Featured' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            onClick={() => setFilterTab(t.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold ${
              filterTab === t.id ? 'bg-sweet-btn text-white shadow' : 'bg-white text-[#0c1f57] border border-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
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
                    {p.verified ? 'Verified' : 'Pending'}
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
                <td className="p-3 text-right space-x-1.5">
                  {!p.verified && (
                    <button onClick={() => approveMember(p.id)} className="px-2 py-1 rounded bg-emerald-600 text-white text-[10px] font-bold">
                      Verify Profile
                    </button>
                  )}
                  <button onClick={() => toggleBlockMemberAdmin(p.id)} className="px-2 py-1 rounded bg-slate-100 text-[#0c1f57] text-[10px] font-bold">
                    {p.status === 'Blocked' ? 'Unblock' : 'Block'}
                  </button>
                  <button onClick={() => deleteProfileAdmin(p.id)} className="p-1 text-rose-600 hover:bg-rose-50 rounded">
                    <Trash2 className="w-3.5 h-3.5 inline" />
                  </button>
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
/* 8. CONTENT MANAGEMENT TAB + PARTIAL EDITOR (image copy 23.png)             */
/* -------------------------------------------------------------------------- */
export const ContentManagementTab: React.FC<{
  sectionsList: any[];
  setSectionsList: React.Dispatch<React.SetStateAction<any[]>>;
}> = ({ sectionsList, setSectionsList }) => {
  const { refreshPublicConfig, showToast } = useApp();
  const [catTab, setCatTab] = useState<'all' | 'Static & Legal' | 'Home' | 'Onboarding & Entry' | 'Discovery'>('all');
  const [editing, setEditing] = useState<any | null>(null);
  const [draftFields, setDraftFields] = useState<Record<string, any>>({});

  const visibleSections = sectionsList.filter((s) => (catTab === 'all' ? true : s.category === catTab));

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
        <p className="text-xs text-slate-500">Manage all website & app sections, static pages, banners, FAQs and lists with live partial editing.</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <MiniKpi label="All Sections" value={sectionsList.length} />
        <MiniKpi label="Static Pages" value={5} />
        <MiniKpi label="Banners" value={3} />
        <MiniKpi label="FAQs" value={24} />
        <MiniKpi label="Success Stories" value={16} />
        <MiniKpi label="Masters / Lists" value={10} />
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'all', label: 'All Sections' },
            { id: 'Static & Legal', label: 'Pages & FAQs' },
            { id: 'Home', label: 'Home Banners' },
            { id: 'Onboarding & Entry', label: 'Splash & Auth' },
            { id: 'Discovery', label: 'Matches & Profile' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            onClick={() => setCatTab(t.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold ${
              catTab === t.id ? 'bg-sweet-btn text-white shadow' : 'bg-white text-[#0c1f57] border border-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
              <tr>
                <th className="p-3">Section / Page</th>
                <th className="p-3">Category</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleSections.map((s) => (
                <tr key={s.sectionKey} className={editing?.sectionKey === s.sectionKey ? 'bg-pink-50/40' : ''}>
                  <td className="p-3">
                    <div className="font-extrabold text-[#0c1f57]">{s.title}</div>
                    <div className="text-[10px] text-slate-400">Updated {s.updatedAt}</div>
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
                      {s.enabled ? 'Active' : 'Disabled'}
                    </button>
                  </td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => {
                        setEditing(s);
                        setDraftFields({ ...s.fields });
                      }}
                      className="px-2.5 py-1 rounded-lg bg-pink-50 text-[#ec0075] font-bold text-[11px] inline-flex items-center gap-1"
                    >
                      <Edit3 className="w-3 h-3" /> Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="lg:col-span-6">
          {editing ? (
            <div className="bg-white rounded-2xl p-4 border border-pink-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <div>
                  <h3 className="text-sm font-extrabold text-[#0c1f57]">Partial Editor: {editing.title}</h3>
                  <p className="text-[11px] text-slate-500">Edit individual fields — changes publish immediately to the website.</p>
                </div>
                <button onClick={() => setEditing(null)}><X className="w-4 h-4 text-slate-400" /></button>
              </div>
              {Object.entries(draftFields).map(([key, val]) => (
                <div key={key} className="bg-slate-50 rounded-xl p-2.5 border border-slate-200/70">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[11px] font-extrabold text-[#0c1f57]">{key}</span>
                    <button onClick={() => saveField(key)} className="text-[10px] font-bold text-[#ec0075] hover:underline flex items-center gap-1">
                      <Save className="w-3 h-3" /> Save Field
                    </button>
                  </div>
                  {typeof val === 'boolean' ? (
                    <input type="checkbox" checked={val} onChange={(e) => setDraftFields((f) => ({ ...f, [key]: e.target.checked }))} className="accent-[#ec0075]" />
                  ) : String(val).length > 60 ? (
                    <textarea rows={3} value={String(val)} onChange={(e) => setDraftFields((f) => ({ ...f, [key]: e.target.value }))} className="w-full bg-white px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs" />
                  ) : (
                    <input type="text" value={String(val)} onChange={(e) => setDraftFields((f) => ({ ...f, [key]: e.target.value }))} className="w-full bg-white px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs" />
                  )}
                </div>
              ))}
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
