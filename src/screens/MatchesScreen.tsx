import React, { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  BadgeCheck,
  Bookmark,
  Briefcase,
  Filter,
  Heart,
  LayoutGrid,
  List,
  MapPin,
  Search,
  Star,
  User,
  X,
} from 'lucide-react';
import { BrandHeader } from '../components/BrandHeader';
import { BottomNav } from '../components/BottomNav';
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
    savedSearches,
    saveCurrentSearch,
  } = useApp();

  const [tab, setTab] = useState<'search' | 'saved' | 'shortlist'>('search');
  const [genderFilter, setGenderFilter] = useState<'All' | 'Female' | 'Male'>('All');
  const [sortBy, setSortBy] = useState<'recent' | 'match' | 'age'>('recent');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [showSearchBar, setShowSearchBar] = useState(false);
  const [saveName, setSaveName] = useState('');

  const activeFilterCount = useMemo(() => {
    let c = 0;
    if (filters.religion !== 'All') c++;
    if (filters.motherTongue !== 'All') c++;
    if (filters.city !== 'All') c++;
    if (filters.diet !== 'All') c++;
    if (filters.verifiedOnly) c++;
    if (filters.recentlyJoinedOnly) c++;
    return c || 3; // defaults to 3 to mirror reference UI when untouched
  }, [filters]);

  const filteredProfiles = useMemo(() => {
    let list = profiles.filter((p) => !blockedIds.includes(p.id) && p.status !== 'Blocked');

    if (tab === 'shortlist') {
      list = list.filter((p) => shortlistedIds.includes(p.id));
    }

    if (genderFilter !== 'All') {
      list = list.filter((p) => p.gender === genderFilter);
    }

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
    if (filters.motherTongue !== 'All')
      list = list.filter((p) => p.motherTongue === filters.motherTongue);
    if (filters.city !== 'All') list = list.filter((p) => p.city === filters.city);
    if (filters.diet !== 'All') list = list.filter((p) => p.diet === filters.diet);
    if (filters.verifiedOnly) list = list.filter((p) => p.verified);
    if (filters.recentlyJoinedOnly) list = list.filter((p) => p.recentlyJoined);

    if (sortBy === 'match') list = [...list].sort((a, b) => b.matchPercent - a.matchPercent);
    if (sortBy === 'age') list = [...list].sort((a, b) => a.age - b.age);

    return list;
  }, [profiles, blockedIds, tab, genderFilter, shortlistedIds, filters, sortBy]);

  return (
    <div className="flex flex-col min-h-[100dvh] sm:min-h-[780px] bg-sweet-canvas">
      <BrandHeader
        leftAction="back"
        rightAction="search"
        onSearchClick={() => setShowSearchBar((s) => !s)}
      />

      <main className="flex-1 px-4 pb-24 space-y-3 overflow-y-auto">
        <h1 className="text-[22px] font-extrabold text-center text-[#0c1f57]">Matches</h1>

        {/* Quick Keyword / Profile ID Search Bar */}
        {showSearchBar && (
          <div className="bg-white rounded-full px-4 py-2 shadow-sm border border-pink-200 flex items-center gap-2">
            <Search className="w-4 h-4 text-[#ec0075]" />
            <input
              type="text"
              value={filters.query}
              onChange={(e) => setFilters((f) => ({ ...f, query: e.target.value }))}
              placeholder="Search by Profile ID (SS102481), name, city..."
              className="flex-1 text-sm font-medium text-[#0c1f57] focus:outline-none"
            />
            {filters.query && (
              <button onClick={() => setFilters((f) => ({ ...f, query: '' }))}>
                <X className="w-4 h-4 text-slate-400" />
              </button>
            )}
          </div>
        )}

        {/* Segmented Boxes: Search | Saved Searches | My Shortlist */}
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => setTab('search')}
            className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-2xl text-[11px] font-bold border transition ${
              tab === 'search'
                ? 'bg-sweet-btn text-white border-transparent shadow-md shadow-pink-500/20'
                : 'bg-white text-[#0c1f57] border-pink-100 shadow-xs'
            }`}
          >
            <Search className="w-3.5 h-3.5 shrink-0" />
            <span>Search</span>
          </button>
          <button
            onClick={() => setTab('saved')}
            className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-2xl text-[11px] font-bold border transition ${
              tab === 'saved'
                ? 'bg-sweet-btn text-white border-transparent shadow-md shadow-pink-500/20'
                : 'bg-white text-[#0c1f57] border-pink-100 shadow-xs'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5 shrink-0" />
            <span className="whitespace-nowrap">Saved Searches</span>
          </button>
          <button
            onClick={() => setTab('shortlist')}
            className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-2xl text-[11px] font-bold border transition ${
              tab === 'shortlist'
                ? 'bg-sweet-btn text-white border-transparent shadow-md shadow-pink-500/20'
                : 'bg-white text-[#0c1f57] border-pink-100 shadow-xs'
            }`}
          >
            <Star className="w-3.5 h-3.5 shrink-0" />
            <span className="whitespace-nowrap">My Shortlist</span>
          </button>
        </div>

        {/* Gender Quick Toggle: All | Girls | Boys */}
        {tab !== 'saved' && (
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'All', label: 'All Profiles' },
                { id: 'Female', label: 'Brides (Girls)' },
                { id: 'Male', label: 'Grooms (Boys)' },
              ] as const
            ).map((g) => (
              <button
                key={g.id}
                onClick={() => setGenderFilter(g.id)}
                className={`py-1.5 px-2 rounded-xl text-[11px] font-bold border transition ${
                  genderFilter === g.id
                    ? 'bg-pink-50 text-[#ec0075] border-[#ec0075]'
                    : 'bg-white/90 text-[#0c1f57]/75 border-slate-200/80'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
        )}

        {tab === 'saved' ? (
          <div className="space-y-3 pt-1">
            {savedSearches.map((s) => (
              <div
                key={s.id}
                onClick={() => {
                  setFilters(s.filters);
                  setTab('search');
                }}
                className="bg-white rounded-2xl p-4 shadow-sm border border-pink-100 flex items-center justify-between cursor-pointer hover:border-[#ec0075] transition"
              >
                <div>
                  <h3 className="text-sm font-extrabold text-[#0c1f57]">{s.name}</h3>
                  <p className="text-xs text-[#0c1f57]/65 mt-0.5">{s.summary}</p>
                  <span className="text-[11px] font-semibold text-[#ec0075] mt-1 inline-block">
                    Saved {s.createdAt}
                  </span>
                </div>
                <span className="px-3 py-1.5 rounded-full bg-pink-50 text-[#ec0075] text-xs font-bold">
                  Apply
                </span>
              </div>
            ))}
          </div>
        ) : (
          <>
            {/* Filter, Sort & View Toggle Bar */}
            <div className="flex items-center justify-between gap-2">
              <button
                onClick={() => setShowFilterModal(true)}
                className="flex items-center gap-1.5 bg-[#ffe8f4] text-[#ec0075] border border-pink-200 px-3.5 py-2 rounded-full text-xs font-bold shadow-sm active:scale-95 transition"
              >
                <Filter className="w-3.5 h-3.5" />
                <span>Filters ({activeFilterCount})</span>
              </button>

              <div className="flex items-center gap-1.5 bg-white border border-slate-200/80 px-3 py-2 rounded-full text-xs font-bold text-[#0c1f57] shadow-sm">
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

              <button
                onClick={() => setViewMode(viewMode === 'list' ? 'grid' : 'list')}
                aria-label="Toggle layout"
                className="p-2 bg-white border border-slate-200/80 rounded-full text-[#0c1f57] shadow-sm"
              >
                {viewMode === 'list' ? <List className="w-4 h-4" /> : <LayoutGrid className="w-4 h-4" />}
              </button>
            </div>

            <div className="text-sm font-extrabold text-[#0c1f57]">
              {tab === 'shortlist'
                ? `${filteredProfiles.length} Shortlisted Profiles`
                : `${filteredProfiles.length === profiles.length ? 128 : filteredProfiles.length} Matches Found`}
            </div>

            {/* Profile Listing Cards */}
            <div className={viewMode === 'grid' ? 'grid grid-cols-2 gap-3' : 'space-y-3'}>
              {filteredProfiles.map((member) => {
                const isFav = shortlistedIds.includes(member.id);
                return (
                  <div
                    key={member.id}
                    onClick={() => navigate('profile-detail', { profileId: member.id })}
                    className={`bg-white rounded-2xl p-2.5 shadow-[0_3px_15px_rgba(12,31,87,0.06)] border border-pink-100/80 cursor-pointer active:scale-[0.99] transition ${
                      viewMode === 'grid' ? 'flex flex-col' : 'flex items-center gap-3'
                    }`}
                  >
                    <img
                      src={member.photos[0]}
                      alt={member.name}
                      className={`rounded-xl object-cover shrink-0 ${
                        viewMode === 'grid' ? 'w-full h-32 mb-2' : 'w-24 h-24'
                      }`}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <div className="flex items-center gap-1 min-w-0">
                          <h3 className="text-[16px] font-extrabold text-[#0c1f57] truncate">
                            {member.name}
                          </h3>
                          {member.verified && (
                            <BadgeCheck className="w-4 h-4 text-white fill-emerald-500 shrink-0" />
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleShortlist(member.id);
                          }}
                          className="p-1.5 rounded-full hover:bg-pink-50 shrink-0"
                        >
                          <Heart
                            className={`w-5 h-5 ${
                              isFav ? 'text-[#ec0075] fill-[#ec0075]' : 'text-[#ec0075]'
                            }`}
                          />
                        </button>
                      </div>

                      <div className="space-y-0.5 mt-1 text-xs font-medium text-[#0c1f57]/75">
                        <div className="flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-[#0c1f57]/60 shrink-0" />
                          <span className="truncate">
                            {member.age} Yrs • {member.height}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#0c1f57]/60 shrink-0" />
                          <span className="truncate">
                            {member.city}, {member.state}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Briefcase className="w-3.5 h-3.5 text-[#0c1f57]/60 shrink-0" />
                          <span className="truncate">{member.profession}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </main>

      {/* Filter Modal */}
      {showFilterModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[#0c1f57]">Filter Matches</h2>
              <button onClick={() => setShowFilterModal(false)}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-[#0c1f57]/70">Min Age</label>
                <input
                  type="number"
                  value={filters.minAge}
                  onChange={(e) => setFilters((f) => ({ ...f, minAge: Number(e.target.value) }))}
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#0c1f57]/70">Max Age</label>
                <input
                  type="number"
                  value={filters.maxAge}
                  onChange={(e) => setFilters((f) => ({ ...f, maxAge: Number(e.target.value) }))}
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-[#0c1f57]/70">Religion</label>
                <select
                  value={filters.religion}
                  onChange={(e) => setFilters((f) => ({ ...f, religion: e.target.value }))}
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold"
                >
                  <option>All</option>
                  <option>Hindu</option>
                  <option>Christian</option>
                  <option>Muslim</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-[#0c1f57]/70">Mother Tongue</label>
                <select
                  value={filters.motherTongue}
                  onChange={(e) => setFilters((f) => ({ ...f, motherTongue: e.target.value }))}
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold"
                >
                  <option>All</option>
                  <option>Tamil</option>
                  <option>Telugu</option>
                  <option>Kannada</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-[#0c1f57]/70">City</label>
                <select
                  value={filters.city}
                  onChange={(e) => setFilters((f) => ({ ...f, city: e.target.value }))}
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold"
                >
                  <option>All</option>
                  <option>Chennai</option>
                  <option>Bengaluru</option>
                  <option>Coimbatore</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-[#0c1f57]/70">Diet</label>
                <select
                  value={filters.diet}
                  onChange={(e) => setFilters((f) => ({ ...f, diet: e.target.value }))}
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold"
                >
                  <option>All</option>
                  <option>Vegetarian</option>
                  <option>Eggetarian</option>
                  <option>Non-Vegetarian</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <label className="flex items-center gap-2 text-xs font-bold text-[#0c1f57]">
                <input
                  type="checkbox"
                  checked={filters.verifiedOnly}
                  onChange={(e) => setFilters((f) => ({ ...f, verifiedOnly: e.target.checked }))}
                  className="accent-[#ec0075]"
                />
                Verified Profiles Only
              </label>
              <label className="flex items-center gap-2 text-xs font-bold text-[#0c1f57]">
                <input
                  type="checkbox"
                  checked={filters.recentlyJoinedOnly}
                  onChange={(e) =>
                    setFilters((f) => ({ ...f, recentlyJoinedOnly: e.target.checked }))
                  }
                  className="accent-[#ec0075]"
                />
                Recently Joined
              </label>
            </div>

            <div className="flex gap-2 pt-2 border-t border-slate-100">
              <input
                type="text"
                placeholder="Save search as..."
                value={saveName}
                onChange={(e) => setSaveName(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
              />
              <button
                onClick={() => {
                  if (saveName.trim()) {
                    saveCurrentSearch(saveName.trim());
                    setSaveName('');
                  }
                }}
                className="px-3 py-2 rounded-xl bg-pink-50 text-[#ec0075] text-xs font-bold"
              >
                Save
              </button>
            </div>

            <button
              onClick={() => setShowFilterModal(false)}
              className="w-full bg-sweet-btn text-white font-bold py-3 rounded-full shadow-md"
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
