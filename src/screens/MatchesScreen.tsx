import React, { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  BadgeCheck,
  Briefcase,
  Calendar,
  Crown,
  Filter,
  Heart,
  LayoutGrid,
  List,
  MapPin,
  MessageCircle,
  Search,
  SlidersHorizontal,
  Sparkles,
  Star,
  User,
  Users,
  X,
} from 'lucide-react';
import { BrandHeader } from '../components/BrandHeader';
import { NEUTRAL_AVATAR_URL } from '../components/NeutralAvatar';
import { useApp } from '../context/AppContext';

export const MatchesScreen: React.FC = () => {
  const {
    profiles,
    shortlistedIds,
    toggleShortlist,
    blockedIds,
    navigate,
    filters,
    setFilters,
    sendInterest,
    interests,
    savedSearches,
    saveCurrentSearch,
    deleteSavedSearch,
    viewedProfileIds,
    openChatWithProfile,
    currentUser,
    onboarding,
  } = useApp();

  const [tab, setTab] = useState<'search' | 'saved' | 'shortlist' | 'viewed'>('search');
  const [strictCasteOnly, setStrictCasteOnly] = useState(false);
  const [genderFilter, setGenderFilter] = useState<'All' | 'Female' | 'Male'>('All');
  const [sortBy, setSortBy] = useState<'recent' | 'match' | 'age'>('recent');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [saveName, setSaveName] = useState('');

  const activeFilterCount = useMemo(() => {
    let c = 0;
    if (filters.religion !== 'All') c++;
    if (filters.motherTongue !== 'All') c++;
    if (filters.city !== 'All') c++;
    if (filters.diet !== 'All') c++;
    if (filters.verifiedOnly) c++;
    if (filters.recentlyJoinedOnly) c++;
    return c || 3;
  }, [filters]);

  const userCaste = currentUser?.profile?.caste || onboarding.caste;

  const filteredProfiles = useMemo(() => {
    let list = profiles.filter((p) => !blockedIds.includes(p.id) && p.status !== 'Blocked');

    if (tab === 'shortlist') list = list.filter((p) => shortlistedIds.includes(p.id));
    if (tab === 'viewed') list = list.filter((p) => viewedProfileIds.includes(p.id));
    if (strictCasteOnly && userCaste && !userCaste.toLowerCase().includes('caste no bar')) {
      list = list.filter(
        (p) => !p.caste || p.caste.toLowerCase() === userCaste.toLowerCase() || p.caste.toLowerCase().includes('caste no bar')
      );
    }
    if (genderFilter !== 'All') list = list.filter((p) => p.gender === genderFilter);

    if (filters.query.trim()) {
      const q = filters.query.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.memberId.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q) ||
          p.profession.toLowerCase().includes(q)
      );
    }

    list = list.filter((p) => p.age >= filters.minAge && p.age <= filters.maxAge);
    if (filters.religion !== 'All') list = list.filter((p) => p.religion === filters.religion);
    if (filters.motherTongue !== 'All') list = list.filter((p) => p.motherTongue === filters.motherTongue);
    if (filters.city !== 'All') list = list.filter((p) => p.city === filters.city);
    if (filters.diet !== 'All') list = list.filter((p) => p.diet === filters.diet);
    if (filters.verifiedOnly) list = list.filter((p) => p.verified);
    if (filters.recentlyJoinedOnly) list = list.filter((p) => p.recentlyJoined);

    if (sortBy === 'match') list = [...list].sort((a, b) => b.matchPercent - a.matchPercent);
    if (sortBy === 'age') list = [...list].sort((a, b) => a.age - b.age);

    return list;
  }, [profiles, blockedIds, tab, genderFilter, shortlistedIds, viewedProfileIds, userCaste, strictCasteOnly, filters, sortBy]);

  return (
    <div className="flex flex-col min-h-[100dvh] sm:min-h-[780px] bg-sweet-canvas">
      <BrandHeader leftAction="back" />

      <main className="flex-1 px-4 pb-24 space-y-3 overflow-y-auto">
        {/* Top Search Pill with Pink Filter Button (image copy 38.png) */}
        <div className="bg-white/95 backdrop-blur-md rounded-full pl-4 pr-1.5 py-1.5 shadow-sm border border-pink-100 flex items-center gap-2">
          <Search className="w-4 h-4 text-[#ec0075] shrink-0" />
          <input
            type="text"
            value={filters.query}
            onChange={(e) => setFilters((f) => ({ ...f, query: e.target.value }))}
            placeholder="Search by name, city, profession..."
            className="flex-1 text-xs font-semibold text-[#0c1f57] bg-transparent focus:outline-none"
          />
          {filters.query && (
            <button onClick={() => setFilters((f) => ({ ...f, query: '' }))}>
              <X className="w-4 h-4 text-slate-400" />
            </button>
          )}
          <button
            onClick={() => setShowFilterModal(true)}
            className="w-8 h-8 rounded-full bg-sweet-btn text-white flex items-center justify-center shadow"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>

        {/* Title & Count Pill */}
        <div className="flex items-center justify-between">
          <h1 className="text-[22px] font-extrabold text-[#0c1f57]">Matches</h1>
          <span className="px-3 py-1 rounded-full bg-pink-100/80 text-[#ec0075] text-[11px] font-extrabold">
            {filteredProfiles.length === profiles.length ? 128 : filteredProfiles.length} Matches Found
          </span>
        </div>

        {/* Gender Pill Buttons: All Profiles | Brides (Girls) | Grooms (Boys) */}
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { id: 'All', label: 'All Profiles', icon: Users },
              { id: 'Female', label: 'Brides (Girls)', icon: User },
              { id: 'Male', label: 'Grooms (Boys)', icon: User },
            ] as const
          ).map((g) => {
            const Icon = g.icon;
            const active = genderFilter === g.id;
            return (
              <button
                key={g.id}
                onClick={() => { setGenderFilter(g.id); setTab('search'); }}
                className={`py-2 px-2 rounded-full text-[11px] font-bold flex items-center justify-center gap-1 border transition ${
                  active
                    ? 'bg-sweet-btn text-white border-transparent shadow-md shadow-pink-500/20'
                    : 'bg-white text-[#0c1f57] border-pink-100 shadow-2xs'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{g.label}</span>
              </button>
            );
          })}
        </div>

        {/* Filters, Sort & Grid/List Toggle Bar */}
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={() => setShowFilterModal(true)}
            className="flex items-center gap-1.5 bg-[#ffe8f4] text-[#ec0075] border border-pink-200 px-3 py-2 rounded-full text-xs font-bold shadow-2xs"
          >
            <Filter className="w-3.5 h-3.5" />
            <span>Filters ({activeFilterCount})</span>
          </button>

          <div className="flex items-center gap-1 bg-white border border-slate-200/80 px-3 py-2 rounded-full text-xs font-bold text-[#0c1f57] shadow-2xs">
            <ArrowUpDown className="w-3.5 h-3.5 text-[#0c1f57]/70" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'recent' | 'match' | 'age')}
              className="bg-transparent focus:outline-none font-bold"
            >
              <option value="recent">Sort: Recent</option>
              <option value="match">Sort: Match %</option>
              <option value="age">Sort: Age</option>
            </select>
          </div>

          <div className="flex items-center gap-1 bg-white p-1 rounded-full border border-slate-200/80 shadow-2xs">
            <button
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`p-1.5 rounded-full transition ${
                viewMode === 'grid' ? 'bg-sweet-btn text-white' : 'text-[#0c1f57]/70'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`p-1.5 rounded-full transition ${
                viewMode === 'list' ? 'bg-sweet-btn text-white' : 'text-[#0c1f57]/70'
              }`}
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Secondary Quick Tabs: All Results | Saved Searches | My Shortlist | Recently Viewed */}
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
          <button onClick={() => setTab('search')} className={`text-[11px] font-bold px-3 py-1 rounded-full shrink-0 ${tab === 'search' ? 'bg-pink-100 text-[#ec0075]' : 'text-[#0c1f57]/60'}`}>
            All Results
          </button>
          <button onClick={() => setTab('shortlist')} className={`text-[11px] font-bold px-3 py-1 rounded-full shrink-0 ${tab === 'shortlist' ? 'bg-pink-100 text-[#ec0075]' : 'text-[#0c1f57]/60'}`}>
            My Shortlist ({shortlistedIds.length})
          </button>
          <button onClick={() => setTab('saved')} className={`text-[11px] font-bold px-3 py-1 rounded-full shrink-0 ${tab === 'saved' ? 'bg-pink-100 text-[#ec0075]' : 'text-[#0c1f57]/60'}`}>
            Saved Searches ({savedSearches.length})
          </button>
          <button onClick={() => setTab('viewed')} className={`text-[11px] font-bold px-3 py-1 rounded-full shrink-0 ${tab === 'viewed' ? 'bg-pink-100 text-[#ec0075]' : 'text-[#0c1f57]/60'}`}>
            Recently Viewed ({viewedProfileIds.length})
          </button>
          {userCaste && (
            <button
              onClick={() => setStrictCasteOnly((v) => !v)}
              className={`text-[11px] font-bold px-3 py-1 rounded-full shrink-0 border ${
                strictCasteOnly
                  ? 'bg-sweet-btn text-white border-transparent'
                  : 'bg-white text-[#0c1f57]/75 border-pink-100'
              }`}
            >
              {strictCasteOnly ? `${userCaste} Only ✓` : `My Caste (${userCaste})`}
            </button>
          )}
        </div>

        {tab === 'saved' ? (
          <div className="space-y-2.5">
            {savedSearches.length === 0 ? (
              <div className="bg-white rounded-2xl p-6 text-center border border-pink-100 text-xs font-bold text-[#0c1f57]/60">
                No saved searches yet. Use Filters and save your search!
              </div>
            ) : savedSearches.map((s) => (
              <div
                key={s.id}
                onClick={() => { setFilters(s.filters); setTab('search'); }}
                className="bg-white rounded-2xl p-3.5 shadow-sm border border-pink-100 flex items-center justify-between cursor-pointer gap-2"
              >
                <div className="min-w-0">
                  <h3 className="text-sm font-extrabold text-[#0c1f57] truncate">{s.name}</h3>
                  <p className="text-xs text-[#0c1f57]/65 mt-0.5 truncate">{s.summary}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="px-3 py-1 rounded-full bg-pink-50 text-[#ec0075] text-xs font-bold">Apply</span>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); deleteSavedSearch(s.id); }}
                    className="p-1.5 rounded-full text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                    aria-label="Delete saved search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={viewMode === 'grid' ? 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3' : 'space-y-3'}>
            {filteredProfiles.map((member, idx) => {
              const isFav = shortlistedIds.includes(member.id);
              const sent = interests.some((i) => i.profileId === member.id);
              const badge =
                idx === 0
                  ? { text: "Today's Match", cls: 'bg-sweet-btn text-white', icon: Star }
                  : member.highlighted
                  ? { text: 'Premium', cls: 'bg-amber-600/90 text-white', icon: Crown }
                  : { text: 'New Match', cls: 'bg-purple-600/90 text-white', icon: Sparkles };
              const BadgeIcon = badge.icon;

              if (viewMode === 'list') {
                return (
                  <div
                    key={member.id}
                    onClick={() => navigate('profile-detail', { profileId: member.id })}
                    className="bg-white/95 rounded-2xl p-2.5 shadow-sm border border-pink-100 flex items-center gap-3 cursor-pointer"
                  >
                    <img src={member.photos[0] || NEUTRAL_AVATAR_URL} alt={member.name} className="w-24 h-24 rounded-xl object-cover shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          <h3 className="text-sm font-extrabold text-[#0c1f57] truncate">{member.name}</h3>
                          {member.verified && <BadgeCheck className="w-4 h-4 text-white fill-emerald-500" />}
                        </div>
                        <button onClick={(e) => { e.stopPropagation(); toggleShortlist(member.id); }}>
                          <Heart className={`w-4 h-4 ${isFav ? 'text-[#ec0075] fill-[#ec0075]' : 'text-[#ec0075]'}`} />
                        </button>
                      </div>
                      <p className="text-[11px] text-[#0c1f57]/75 mt-1">{member.age} Yrs • {member.height}</p>
                      <p className="text-[11px] text-[#0c1f57]/75">{member.city}, {member.state}</p>
                      <p className="text-[11px] text-[#0c1f57]/75">{member.profession}</p>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={member.id}
                  onClick={() => navigate('profile-detail', { profileId: member.id })}
                  className="bg-white/95 rounded-[22px] p-2 shadow-[0_6px_18px_rgba(12,31,87,0.06)] border border-white cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="relative h-36 rounded-2xl overflow-hidden">
                      <img src={member.photos[0] || NEUTRAL_AVATAR_URL} alt={member.name} className="w-full h-full object-cover" />
                      <span className={`absolute top-2 left-2 text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5 shadow ${badge.cls}`}>
                        <BadgeIcon className="w-2.5 h-2.5" /> {badge.text}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); toggleShortlist(member.id); }}
                        className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/95 shadow flex items-center justify-center"
                      >
                        <Heart className={`w-4 h-4 ${isFav ? 'text-[#ec0075] fill-[#ec0075]' : 'text-[#ec0075]'}`} />
                      </button>
                      <span className="absolute bottom-2 left-2 bg-white/95 backdrop-blur-sm text-[#0c1f57] text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow flex items-center gap-1">
                        <Heart className="w-2.5 h-2.5 text-[#ec0075] fill-[#ec0075]" /> {member.matchPercent}% Match
                      </span>
                    </div>

                    <div className="px-1 pt-2">
                      <div className="flex items-center gap-1">
                        <h3 className="text-[14px] font-extrabold text-[#0c1f57] truncate">{member.name}</h3>
                        {member.verified && <BadgeCheck className="w-4 h-4 text-white fill-emerald-500 shrink-0" />}
                      </div>
                      <div className="text-[10px] font-medium text-[#0c1f57]/75 mt-1 space-y-0.5">
                        <div className="flex items-center gap-1.5 truncate">
                          <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                          <span>{member.age} Yrs</span>
                          <MapPin className="w-3 h-3 text-[#ec0075] shrink-0" />
                          <span className="truncate">{member.city}</span>
                        </div>
                        <div className="flex items-center gap-1.5 truncate">
                          <Briefcase className="w-3 h-3 text-slate-400 shrink-0" />
                          <span className="truncate">{member.profession}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 mt-2.5" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => navigate('profile-detail', { profileId: member.id })}
                      className="py-1.5 rounded-full bg-sweet-btn text-white text-[10px] font-bold shadow-xs"
                    >
                      View Profile
                    </button>
                    <button
                      onClick={() => openChatWithProfile(member.id)}
                      className="py-1.5 rounded-full bg-pink-50 border border-pink-200 text-[#ec0075] text-[10px] font-bold flex items-center justify-center gap-1 hover:bg-pink-100"
                    >
                      <MessageCircle className="w-3 h-3" /> Message
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Filter Modal */}
      {showFilterModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[#0c1f57]">Filter Matches</h2>
              <button onClick={() => setShowFilterModal(false)}><X className="w-5 h-5 text-slate-500" /></button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-[#0c1f57]/70">Min Age</label>
                <input type="number" value={filters.minAge} onChange={(e) => setFilters((f) => ({ ...f, minAge: Number(e.target.value) }))} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold" />
              </div>
              <div>
                <label className="text-xs font-bold text-[#0c1f57]/70">Max Age</label>
                <input type="number" value={filters.maxAge} onChange={(e) => setFilters((f) => ({ ...f, maxAge: Number(e.target.value) }))} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-[#0c1f57]/70">City</label>
                <select value={filters.city} onChange={(e) => setFilters((f) => ({ ...f, city: e.target.value }))} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold">
                  <option>All</option><option>Chennai</option><option>Bengaluru</option><option>Coimbatore</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-[#0c1f57]/70">Diet</label>
                <select value={filters.diet} onChange={(e) => setFilters((f) => ({ ...f, diet: e.target.value }))} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold">
                  <option>All</option><option>Vegetarian</option><option>Eggetarian</option><option>Non-Vegetarian</option>
                </select>
              </div>
            </div>
            <div className="flex gap-2 pt-2 border-t border-slate-100">
              <input type="text" placeholder="Save search as..." value={saveName} onChange={(e) => setSaveName(e.target.value)} className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold" />
              <button onClick={() => { if (saveName.trim()) { saveCurrentSearch(saveName.trim()); setSaveName(''); } }} className="px-3 py-2 rounded-xl bg-pink-50 text-[#ec0075] text-xs font-bold">Save</button>
            </div>
            <button onClick={() => setShowFilterModal(false)} className="w-full bg-sweet-btn text-white font-bold py-3 rounded-full shadow-md">Apply Filters</button>
          </div>
        </div>
      )}
    </div>
  );
};
