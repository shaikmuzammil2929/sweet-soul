import React, { useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  ChevronRight,
  Flag,
  Flower2,
  GraduationCap,
  Heart,
  Image as ImageIcon,
  Lock,
  MapPin,
  MoreVertical,
  Phone,
  Send,
  ShieldBan,
  User,
  Users,
} from 'lucide-react';
import { BrandHeader } from '../components/BrandHeader';
import { CircularProgress } from '../components/CircularProgress';
import { useApp } from '../context/AppContext';

export const ProfileDetailScreen: React.FC = () => {
  const {
    profiles,
    selectedProfileId,
    shortlistedIds,
    toggleShortlist,
    sendInterest,
    interests,
    revealContact,
    viewedContacts,
    currentPlan,
    navigate,
    goBack,
    blockProfile,
    reportProfile,
    showToast,
  } = useApp();

  const member = profiles.find((p) => p.id === selectedProfileId) || profiles[0];
  const [photoIdx, setPhotoIdx] = useState(0);
  const [expanded, setExpanded] = useState<'edu' | 'family' | 'lifestyle' | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const isFav = shortlistedIds.includes(member.id);
  const alreadySent = interests.some((i) => i.profileId === member.id);
  const contactUnlocked = viewedContacts.includes(member.id) && currentPlan !== 'free';

  const handleViewContact = () => {
    const res = revealContact(member.id);
    if (!res.ok) {
      showToast(res.reason || 'Upgrade to Gold & above to view contact');
      navigate('subscriptions');
    } else {
      showToast(`Contact unlocked: ${member.phone}`);
    }
  };

  return (
    <div className="flex flex-col min-h-[100dvh] sm:min-h-[780px] bg-sweet-canvas">
      <BrandHeader leftAction="back" />

      <div className="flex-1 px-4 pb-24 space-y-3 overflow-y-auto">
        {/* Sub-toolbar matching image copy 6.png */}
        <div className="relative flex items-center justify-between py-0.5">
          <button
            onClick={goBack}
            className="p-1.5 -ml-1.5 rounded-full hover:bg-white/70 text-[#0c1f57]"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-1">
            <button
              onClick={() => toggleShortlist(member.id)}
              className="p-1.5 rounded-full hover:bg-white/70"
            >
              <Heart
                className={`w-6 h-6 ${
                  isFav ? 'text-[#ec0075] fill-[#ec0075]' : 'text-[#ec0075]'
                }`}
              />
            </button>
            <button
              onClick={() => setMenuOpen((o) => !o)}
              className="p-1.5 rounded-full hover:bg-white/70 text-[#0c1f57]"
            >
              <MoreVertical className="w-5 h-5" />
            </button>
          </div>

          {menuOpen && (
            <div className="absolute right-0 top-9 z-30 bg-white rounded-2xl shadow-xl border border-pink-100 py-1.5 w-44">
              <button
                onClick={() => {
                  setMenuOpen(false);
                  blockProfile(member.id);
                }}
                className="w-full px-3.5 py-2 text-left text-xs font-bold text-rose-600 hover:bg-rose-50 flex items-center gap-2"
              >
                <ShieldBan className="w-4 h-4" /> Block Profile
              </button>
              <button
                onClick={() => {
                  setMenuOpen(false);
                  reportProfile(member.id, 'Inappropriate content');
                }}
                className="w-full px-3.5 py-2 text-left text-xs font-bold text-[#0c1f57] hover:bg-slate-50 flex items-center gap-2"
              >
                <Flag className="w-4 h-4" /> Report Misuse
              </button>
            </div>
          )}
        </div>

        {/* Hero Photo Gallery */}
        <div
          onClick={() => setPhotoIdx((i) => (i + 1) % member.photos.length)}
          className="relative h-56 rounded-[24px] overflow-hidden shadow-md cursor-pointer group"
        >
          <img
            src={member.photos[photoIdx]}
            alt={member.name}
            className="w-full h-full object-cover transition duration-300 group-hover:scale-[1.02]"
          />
          <div className="absolute bottom-3 right-3 bg-black/70 backdrop-blur-sm text-white text-xs font-bold px-2.5 py-1 rounded-lg flex items-center gap-1.5">
            <ImageIcon className="w-3.5 h-3.5" />
            <span>
              {photoIdx + 1} / {member.photos.length}
            </span>
          </div>
        </div>

        {/* Name, Meta & Match Percentage */}
        <div className="flex items-center justify-between gap-3 pt-1">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h1 className="text-[22px] font-extrabold text-[#0c1f57] truncate">
                {member.name}
              </h1>
              {member.verified && (
                <BadgeCheck className="w-5 h-5 text-white fill-emerald-500 shrink-0" />
              )}
            </div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0c1f57]/75 mt-1">
              <User className="w-3.5 h-3.5 shrink-0" />
              <span>
                {member.age} Years • {member.height} ({member.heightCm} cm)
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0c1f57]/75 mt-0.5">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>
                {member.city}, {member.state}
              </span>
            </div>
          </div>

          <CircularProgress
            percent={member.matchPercent}
            size={74}
            strokeWidth={7}
            label={`${member.matchPercent}%`}
            subLabel="Match"
          />
        </div>

        {/* About Me */}
        <div className="pt-1">
          <h2 className="text-[15px] font-extrabold text-[#ec0075]">About Me</h2>
          <p className="text-[13px] text-[#0c1f57]/85 font-medium leading-relaxed mt-1">
            {member.aboutMe}
          </p>
        </div>

        {/* Contact Info Banner if Unlocked */}
        {contactUnlocked && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Phone className="w-5 h-5 text-emerald-600" />
              <div>
                <p className="text-xs font-bold text-emerald-900">Phone / WhatsApp Unlocked</p>
                <p className="text-sm font-extrabold text-emerald-700">{member.phone}</p>
              </div>
            </div>
          </div>
        )}

        {/* Education & Career Card */}
        <DetailAccordionCard
          iconBg="bg-blue-50 text-[#2b65d9]"
          icon={<GraduationCap className="w-6 h-6" />}
          title="Education & Career"
          summary={`${member.education}, ${member.profession} at ${member.employer || 'Leading Firm'} • ${member.annualIncome}`}
          expanded={expanded === 'edu'}
          onToggle={() => setExpanded(expanded === 'edu' ? null : 'edu')}
        >
          <div className="text-xs text-[#0c1f57]/80 space-y-1 pt-2 border-t border-slate-100 mt-2">
            <p><span className="font-bold">College:</span> {member.college || 'Premier University'}</p>
            <p><span className="font-bold">Work Location:</span> {member.workLocation || member.city}</p>
            <p><span className="font-bold">Religion / Caste:</span> {member.religion} • {member.caste}</p>
          </div>
        </DetailAccordionCard>

        {/* Family Details Card */}
        <DetailAccordionCard
          iconBg="bg-pink-50 text-[#ec0075]"
          icon={<Users className="w-6 h-6" />}
          title="Family Details"
          summary={`Father: ${member.fatherOccupation}\nMother: ${member.motherOccupation} • ${member.siblings}`}
          expanded={expanded === 'family'}
          onToggle={() => setExpanded(expanded === 'family' ? null : 'family')}
        >
          <div className="text-xs text-[#0c1f57]/80 space-y-1 pt-2 border-t border-slate-100 mt-2">
            <p><span className="font-bold">Family Type:</span> {member.familyType}</p>
            <p><span className="font-bold">Family Status:</span> {member.familyStatus}</p>
            <p><span className="font-bold">Native Place:</span> {member.nativePlace || member.city}</p>
          </div>
        </DetailAccordionCard>

        {/* Lifestyle Card */}
        <DetailAccordionCard
          iconBg="bg-purple-50 text-purple-600"
          icon={<Flower2 className="w-6 h-6" />}
          title="Lifestyle"
          summary={`${member.diet} • ${member.smoking} • ${member.drinking}\nHobbies: ${member.hobbies.join(', ')}`}
          expanded={expanded === 'lifestyle'}
          onToggle={() => setExpanded(expanded === 'lifestyle' ? null : 'lifestyle')}
        >
          <div className="text-xs text-[#0c1f57]/80 space-y-1 pt-2 border-t border-slate-100 mt-2">
            <p><span className="font-bold">Mother Tongue:</span> {member.motherTongue}</p>
            <p><span className="font-bold">Star / Rashi:</span> {member.star || 'Available on request'}</p>
          </div>
        </DetailAccordionCard>
      </div>

      {/* Action Bar above BottomNav */}
      <div className="sticky bottom-[74px] z-20 bg-white/95 backdrop-blur-md border-t border-pink-100 px-4 py-3 mb-20 grid grid-cols-2 gap-3">
        <button
          onClick={() => sendInterest(member.id)}
          className="bg-sweet-btn text-white font-bold text-sm py-3.5 px-4 rounded-full shadow-lg shadow-pink-500/25 flex items-center justify-center gap-2 active:scale-95 transition"
        >
          <Send className="w-4 h-4" />
          <span>{alreadySent ? 'Interest Sent' : 'Send Interest'}</span>
        </button>

        <button
          onClick={handleViewContact}
          className="bg-white text-[#0c1f57] border border-slate-200 font-bold text-xs py-2.5 px-3 rounded-full shadow-sm flex items-center justify-center gap-2 active:scale-95 transition text-left"
        >
          {contactUnlocked ? (
            <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <Lock className="w-4 h-4 text-[#0c1f57] shrink-0" />
          )}
          <div className="leading-tight">
            <div className="font-extrabold text-[13px]">
              {contactUnlocked ? 'Call Now' : 'View Contact'}
            </div>
            <div className="text-[10px] font-semibold text-[#0c1f57]/70">
              {contactUnlocked ? member.phone : '(Gold & above)'}
            </div>
          </div>
        </button>
      </div>
    </div>
  );
};

interface DetailAccordionCardProps {
  iconBg: string;
  icon: React.ReactNode;
  title: string;
  summary: string;
  expanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

const DetailAccordionCard: React.FC<DetailAccordionCardProps> = ({
  iconBg,
  icon,
  title,
  summary,
  expanded,
  onToggle,
  children,
}) => (
  <div
    onClick={onToggle}
    className="bg-white rounded-2xl p-3.5 shadow-sm border border-pink-100/80 cursor-pointer transition"
  >
    <div className="flex items-center gap-3">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${iconBg}`}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="text-[15px] font-extrabold text-[#0c1f57]">{title}</h3>
        <p className="text-xs text-[#0c1f57]/75 font-medium whitespace-pre-line leading-snug mt-0.5">
          {summary}
        </p>
      </div>
      <ChevronRight
        className={`w-5 h-5 text-[#0c1f57]/50 shrink-0 transition-transform ${
          expanded ? 'rotate-90' : ''
        }`}
      />
    </div>
    {expanded && children}
  </div>
);
