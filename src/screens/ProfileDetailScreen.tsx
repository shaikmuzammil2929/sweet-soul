import React, { useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  ChevronRight,
  Flag,
  Flower2,
  GraduationCap,
  Heart,
  Image as ImageIcon,
  Lock,
  MapPin,
  MessageCircle,
  MoreVertical,
  Phone,
  Send,
  ShieldBan,
  SkipForward,
  User,
  Users,
  XCircle,
} from 'lucide-react';
import { BrandHeader } from '../components/BrandHeader';
import { CircularProgress } from '../components/CircularProgress';
import { NEUTRAL_AVATAR_URL } from '../components/NeutralAvatar';
import { formatProfileCreatedBy, useApp } from '../context/AppContext';
import { api, getUserToken } from '../services/api';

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
    openChatWithProfile,
    onboarding,
    showToast,
  } = useApp();

  const member = profiles.find((p) => p.id === selectedProfileId) || profiles[0];
  const memberIdx = profiles.findIndex((p) => p.id === member.id);
  const nextMember = profiles[(memberIdx + 1) % profiles.length];
  const [photoIdx, setPhotoIdx] = useState(0);
  const [expanded, setExpanded] = useState<'edu' | 'family' | 'lifestyle' | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Fraudulent or Fake Profile');
  const [reportDesc, setReportDesc] = useState('');
  const [reportEvidence, setReportEvidence] = useState('');
  const [reportRedFlag, setReportRedFlag] = useState(false);
  const [submittingReport, setSubmittingReport] = useState(false);

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!getUserToken()) {
      showToast('Please sign in to submit a profile report');
      return;
    }
    setSubmittingReport(true);
    try {
      await api.reportProfile({
        reportedUserId: member.id,
        reportedUserName: member.name,
        reportedMemberId: member.memberId,
        reason: reportReason,
        description: reportDesc,
        evidenceUrl: reportEvidence,
        redFlag: reportRedFlag,
      });
      setReportOpen(false);
      setReportDesc('');
      setReportEvidence('');
      setReportRedFlag(false);
      showToast('Report submitted. Our Fraud & Safety team will review it.');
    } catch (err: any) {
      showToast(err.message || 'Unable to submit report');
    } finally {
      setSubmittingReport(false);
    }
  };

  const isFav = shortlistedIds.includes(member.id);
  const alreadySent = interests.some((i) => i.profileId === member.id);
  const contactUnlocked = viewedContacts.includes(member.id) && currentPlan !== 'free';

  const handleViewContact = async () => {
    if (getUserToken()) {
      try {
        const res = await api.viewContactApi(member.id);
        revealContact(member.id);
        showToast(
          res.alreadyViewed
            ? `Contact: ${res.phone} (${res.remaining} views left)`
            : `Unlocked: ${res.phone} • ${res.remaining} of ${res.viewsLimit} views remaining`
        );
        return;
      } catch (err: any) {
        showToast(err.message || 'Upgrade to view mobile numbers');
        navigate('subscriptions');
        return;
      }
    }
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

      <div className="flex-1 px-4 lg:px-8 pb-24 space-y-3 overflow-y-auto max-w-4xl w-full mx-auto">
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

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
          {/* Left Column: Portrait Photo Gallery + Thumbnails */}
          <div className="md:col-span-5 md:sticky md:top-4 space-y-2.5">
            <div
              onClick={() => member.photos.length > 1 && setPhotoIdx((i) => (i + 1) % member.photos.length)}
              className="relative h-72 sm:h-80 md:h-[430px] rounded-[24px] overflow-hidden shadow-md cursor-pointer group bg-slate-100"
            >
              <img
                src={member.photos[photoIdx] || NEUTRAL_AVATAR_URL}
                alt={member.name}
                className="w-full h-full object-cover object-top transition duration-300 group-hover:scale-[1.02]"
              />
              {member.photos.length > 0 && (
                <div className="absolute bottom-3 right-3 bg-black/70 backdrop-blur-sm text-white text-xs font-bold px-2.5 py-1 rounded-lg flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>
                    {photoIdx + 1} / {member.photos.length}
                  </span>
                </div>
              )}
            </div>

            {member.photos.length > 1 && (
              <div className="grid grid-cols-6 gap-1.5">
                {member.photos.slice(0, 6).map((src, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setPhotoIdx(idx)}
                    className={`aspect-square rounded-xl overflow-hidden border-2 transition ${
                      photoIdx === idx ? 'border-[#ec0075] shadow-sm' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={src} alt={`${member.name} ${idx + 1}`} className="w-full h-full object-cover object-top" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Profile Details */}
          <div className="md:col-span-7 space-y-3">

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
                {member.gender || 'Female'} • {member.age} Years • {member.height} ({member.heightCm} cm)
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0c1f57]/75 mt-0.5">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>
                {member.city}, {member.state}
              </span>
            </div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#ec0075] bg-pink-50 px-2.5 py-0.5 rounded-full mt-1.5">
              <span>{formatProfileCreatedBy(member.profileFor, member.gender)}</span>
              {member.creatorName && <span>• {member.creatorName}</span>}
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

        {/* About Me & Bio */}
        <div className="pt-1 space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-extrabold text-[#ec0075]">About Me &amp; Bio</h2>
            <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-[#0c1f57] text-[11px] font-bold">
              Gender: {member.gender || 'Female'}
            </span>
          </div>
          <p className="text-[13px] text-[#0c1f57]/85 font-medium leading-relaxed">
            {member.aboutMe}
          </p>
          {Array.isArray(member.hobbies) && member.hobbies.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {member.hobbies.map((hobby) => (
                <span
                  key={hobby}
                  className="px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 text-[11px] font-bold border border-purple-100"
                >
                  {hobby}
                </span>
              ))}
            </div>
          )}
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

        {/* Contact Information (masked if free, unlocked if paid) */}
        <div className="bg-white rounded-2xl p-3.5 shadow-sm border border-pink-100/80 flex items-center justify-between">
          <div>
            <p className="text-xs font-extrabold text-[#ec0075]">Contact Information</p>
            <p className="text-sm font-extrabold text-[#0c1f57] mt-0.5">
              {contactUnlocked ? member.phone : '+91 90********'}
            </p>
          </div>
          {!contactUnlocked && (
            <button
              type="button"
              onClick={handleViewContact}
              className="text-xs font-extrabold text-[#ec0075] flex items-center gap-1 bg-pink-50 px-3 py-1.5 rounded-full"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Upgrade to view</span>
            </button>
          )}
        </div>

        {/* Partner Preferences Compatibility Card (image copy 80 & 82) */}
        <div className="bg-white rounded-3xl p-4 shadow-sm border border-pink-100/80 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-[#0c1f57]">
              {member.gender === 'Female' ? 'Her' : 'His'} Partner Preferences
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-pink-50 text-[#ec0075] text-[11px] font-extrabold">
              You match 7/10
            </span>
          </div>
          <div className="space-y-2 text-xs">
            {[
              { label: 'Preferred Age', val: `${Math.max(18, member.age - 3)} - ${member.age + 4} Yrs`, matched: true },
              { label: 'Preferred Marital Status', val: member.maritalStatus, matched: true },
              { label: 'Preferred Mother Tongue', val: member.motherTongue, matched: onboarding.motherTongue === member.motherTongue },
              { label: 'Preferred Eating Habits', val: member.diet, matched: onboarding.diet === member.diet },
              { label: 'Preferred Smoking Habits', val: "Doesn't Matter", matched: true },
              { label: 'Preferred Drinking Habits', val: "Doesn't Matter", matched: true },
              { label: 'Preferred Religion', val: member.religion, matched: onboarding.religion === member.religion },
              { label: 'Preferred Caste', val: `${member.caste}, Caste no bar`, matched: true },
            ].map((pref) => (
              <div key={pref.label} className="flex items-center justify-between py-1 border-b border-pink-50 last:border-0">
                <div>
                  <p className="text-[11px] font-semibold text-[#0c1f57]/60">{pref.label}</p>
                  <p className="font-bold text-[#0c1f57]">{pref.val}</p>
                </div>
                {pref.matched ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 text-slate-300 shrink-0" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Report Profile Footer Box */}
        <div className="bg-rose-50/60 border border-rose-200/80 rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <p className="text-xs font-semibold text-[#0c1f57]/80">
            Any problem with this profile? You can report it.
          </p>
          <button
            type="button"
            onClick={() => setReportOpen(true)}
            className="self-start sm:self-auto px-3.5 py-1.5 rounded-full bg-white border border-rose-300 text-rose-600 text-xs font-extrabold inline-flex items-center gap-1.5 hover:bg-rose-50 transition"
          >
            <Flag className="w-3.5 h-3.5" />
            <span>Report</span>
          </button>
        </div>
          </div>
        </div>
      </div>

      {/* Report Profile Modal */}
      {reportOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleReportSubmit}
            className="bg-white w-full max-w-md rounded-3xl p-5 space-y-3 shadow-2xl border border-rose-100"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#0c1f57] flex items-center gap-2">
                <Flag className="w-4 h-4 text-rose-600" /> Report Profile: {member.name}
              </h3>
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                className="text-xs font-bold text-slate-500 hover:text-slate-800"
              >
                Close
              </button>
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-600">Select Report Reason</label>
              <select
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-[#0c1f57]"
              >
                <option value="Fraudulent or Fake Profile">Fraudulent or Fake Profile</option>
                <option value="Misleading Information">Misleading Information</option>
                <option value="Misbehavior or Harassment">Misbehavior or Harassment</option>
                <option value="Inappropriate Messages">Inappropriate Messages</option>
                <option value="Suspicious Activity">Suspicious Activity</option>
                <option value="Impersonation">Impersonation</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-600">Detailed Description</label>
              <textarea
                required
                rows={3}
                value={reportDesc}
                onChange={(e) => setReportDesc(e.target.value)}
                placeholder="Explain the issue in your own words..."
                className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-[#0c1f57]"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-600">Optional Evidence Link / Screenshot URL</label>
              <input
                type="text"
                value={reportEvidence}
                onChange={(e) => setReportEvidence(e.target.value)}
                placeholder="https://... (optional)"
                className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-[#0c1f57]"
              />
            </div>
            <label className="flex items-center gap-2 text-xs font-bold text-rose-700 bg-rose-50 px-3 py-2 rounded-xl cursor-pointer">
              <input
                type="checkbox"
                checked={reportRedFlag}
                onChange={(e) => setReportRedFlag(e.target.checked)}
                className="accent-rose-600"
              />
              <span>Flag this profile as a Red Flag for urgent Admin review</span>
            </label>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                className="px-4 py-2 rounded-full bg-slate-100 text-xs font-bold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingReport}
                className="px-5 py-2 rounded-full bg-rose-600 text-white text-xs font-bold shadow-md disabled:opacity-60"
              >
                {submittingReport ? 'Submitting...' : 'Submit Report'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Action Bar above BottomNav */}
      <div className="sticky bottom-[74px] z-20 bg-white/95 backdrop-blur-md border-t border-pink-100 px-4 lg:px-8 py-2.5 mb-20 space-y-2 max-w-4xl w-full mx-auto lg:rounded-2xl lg:border">
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => {
              blockProfile(member.id);
              goBack();
            }}
            className="bg-slate-50 text-[#0c1f57]/80 border border-slate-200 font-bold text-xs py-2 rounded-full flex items-center justify-center gap-1"
          >
            <ShieldBan className="w-3.5 h-3.5" />
            <span>Don&apos;t Show</span>
          </button>
          <button
            type="button"
            onClick={() => nextMember && navigate('profile-detail', { profileId: nextMember.id })}
            className="bg-slate-50 text-[#0c1f57] border border-slate-200 font-bold text-xs py-2 rounded-full flex items-center justify-center gap-1"
          >
            <SkipForward className="w-3.5 h-3.5 text-[#ec0075]" />
            <span>Skip</span>
          </button>
          <button
            type="button"
            onClick={() => openChatWithProfile(member.id)}
            className="bg-pink-50 text-[#ec0075] border border-pink-200 font-bold text-xs py-2 rounded-full flex items-center justify-center gap-1"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Message</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => sendInterest(member.id)}
            className="bg-sweet-btn text-white font-bold text-sm py-3 px-4 rounded-full shadow-lg shadow-pink-500/25 flex items-center justify-center gap-2 active:scale-95 transition"
          >
            <Send className="w-4 h-4" />
            <span>{alreadySent ? 'Interest Sent' : 'Send Interest'}</span>
          </button>

          <button
            onClick={handleViewContact}
            className="bg-white text-[#0c1f57] border border-slate-200 font-bold text-xs py-2 px-3 rounded-full shadow-sm flex items-center justify-center gap-2 active:scale-95 transition text-left"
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
