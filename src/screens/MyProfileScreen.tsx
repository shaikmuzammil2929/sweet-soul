import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Camera,
  Check,
  ChevronRight,
  Crown,
  Edit3,
  Eye,
  EyeOff,
  FileCheck2,
  HelpCircle,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  MapPin,
  Settings,
  Shield,
  Trash2,
  Upload,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { BrandHeader } from '../components/BrandHeader';
import { CircularProgress } from '../components/CircularProgress';
import { NEUTRAL_AVATAR_URL, isRealPhotoUrl } from '../components/NeutralAvatar';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';

const EDU_OPTIONS = ['10th', 'Intermediate', 'Diploma', 'ITI', 'B.A.', 'B.Com', 'B.Sc.', 'B.Tech', 'B.E.', 'BBA', 'BCA', 'MBA', 'MCA', 'M.Tech', 'M.Sc.', 'M.Com', 'MBBS', 'PhD', 'Others'];
const PROF_OPTIONS = ['Software Developer', 'Government Employee', 'Private Employee', 'Business', 'Doctor', 'Engineer', 'Teacher', 'Farmer', 'Carpenter', 'Plumber', 'Electrician', 'Driver', 'Technician', 'Self-Employed', 'Homemaker', 'Student', 'Other'];
const HOBBY_OPTIONS = ['Music', 'Travelling', 'Cooking', 'Reading', 'Movies', 'Sports', 'Photography', 'Gardening', 'Fitness', 'Dancing', 'Art'];
const MARITAL_OPTIONS = ['Never Married', 'Divorced', 'Widowed', 'Awaiting Divorce', 'Separated'];
const FAMILY_CHILDREN_OPTIONS = ['No Children', 'Single Mother', 'Single Father', 'Children Living With Me', 'Children Living Separately', 'Prefer Not to Disclose'];
const DISABILITY_OPTIONS = ['No disability', 'Physical disability', 'Visual impairment', 'Hearing impairment', 'Other', 'Prefer not to disclose'];

export const MyProfileScreen: React.FC = () => {
  const {
    onboarding,
    profileCompleteness,
    currentPlan,
    plans,
    navigate,
    logoutUser,
    payments,
    showToast,
    currentUser,
    refreshCurrentUser,
    platformSettings,
  } = useApp();

  const [photoPrivacy, setPhotoPrivacy] = useState<'all' | 'subscribers' | 'request'>(
    currentUser?.profile?.privacy?.photoVisibility || 'subscribers'
  );
  const [profileHidden, setProfileHidden] = useState(
    currentUser?.profile?.privacy?.profileVisible === false
  );
  const [previewMode, setPreviewMode] = useState(false);

  // Avatar upload & preview
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  // ID Proof Verification
  const [idProof, setIdProof] = useState<any>(null);
  const [idDocType, setIdDocType] = useState('Aadhaar Card');
  const [idLast4, setIdLast4] = useState('');
  const [idFile, setIdFile] = useState<File | null>(null);
  const [uploadingId, setUploadingId] = useState(false);

  useEffect(() => {
    api.getIdProof().then((res) => setIdProof(res.verification || null)).catch(() => {});
  }, []);

  // Edit Profile Modal
  const [showEditModal, setShowEditModal] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [customEdu, setCustomEdu] = useState('');
  const [customProf, setCustomProf] = useState('');
  const [customHobby, setCustomHobby] = useState('');
  const [editForm, setEditForm] = useState({
    fullName: currentUser?.fullName || onboarding.fullName || '',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
    dob: currentUser?.profile?.dob || onboarding.dob || '',
    gender: currentUser?.profile?.gender || onboarding.gender || 'Female',
    city: currentUser?.profile?.city || onboarding.city || '',
    state: currentUser?.profile?.state || onboarding.state || '',
    education: currentUser?.profile?.education || onboarding.qualification || '',
    college: currentUser?.profile?.college || '',
    occupation: currentUser?.profile?.occupation || onboarding.occupation || '',
    annualIncome: currentUser?.profile?.annualIncome || onboarding.annualIncome || '',
    maritalStatus: currentUser?.profile?.maritalStatus || onboarding.maritalStatus || 'Never Married',
    familyChildrenStatus: currentUser?.profile?.familyChildrenStatus || 'No Children',
    disability: currentUser?.profile?.disability || 'No disability',
    disabilityDetails: currentUser?.profile?.disabilityDetails || '',
    disabilityVisible: currentUser?.profile?.disabilityVisible !== false,
    diet: currentUser?.profile?.diet || onboarding.diet || 'Vegetarian',
    drinkingHabit: currentUser?.profile?.drinkingHabit || 'Non-Alcoholic',
    smokingHabit: currentUser?.profile?.smokingHabit || 'Non-Smoker',
    hobbies: (currentUser?.profile?.interests || currentUser?.profile?.hobbies || onboarding.interests || []) as string[],
    aboutMe: currentUser?.profile?.aboutMe || onboarding.aboutMe || '',
  });

  // Account Settings Modal
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [passForm, setPassForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [sessions, setSessions] = useState<any[]>([]);

  const activePlan = plans.find((p) => p.id === currentPlan) || plans[0];
  const displayName = currentUser?.fullName || onboarding.fullName || 'Member';
  const displayMemberId = currentUser?.memberId || 'SSM000001';
  const displayCity = currentUser?.profile?.city || onboarding.city || 'India';
  const displayAvatar = avatarPreview || (isRealPhotoUrl(currentUser?.avatarUrl) ? currentUser!.avatarUrl! : NEUTRAL_AVATAR_URL);

  const handleSelectAvatar = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleUploadAvatar = async () => {
    if (!avatarFile) return;
    setUploadingAvatar(true);
    try {
      const res = await api.uploadUserAvatar(avatarFile);
      await refreshCurrentUser();
      setAvatarFile(null);
      setAvatarPreview(null);
      showToast(`Profile picture updated (${res.storage === 's3' ? 'AWS S3' : 'Saved'})!`);
    } catch (err: any) {
      showToast(err.message || 'Failed to upload profile picture');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleDeleteAvatar = async () => {
    setUploadingAvatar(true);
    try {
      await api.deleteUserAvatar();
      await refreshCurrentUser();
      setAvatarFile(null);
      setAvatarPreview(null);
      showToast('Profile photo removed.');
    } catch (err: any) {
      showToast(err.message || 'Failed to remove photo');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleUploadIdProof = async () => {
    if (!idFile) {
      showToast('Please select an ID proof document image or PDF');
      return;
    }
    setUploadingId(true);
    try {
      const res = await api.submitIdProof(idDocType, idLast4, idFile);
      setIdProof(res.verification);
      setIdFile(null);
      showToast('ID proof submitted securely for admin verification.');
    } catch (err: any) {
      showToast(err.message || 'Failed to upload ID proof');
    } finally {
      setUploadingId(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    const finalEdu = editForm.education === 'Others' ? (customEdu.trim() || 'Others') : editForm.education;
    const finalProf = editForm.occupation === 'Other' ? (customProf.trim() || 'Other') : editForm.occupation;
    try {
      await api.updateUserProfile({
        fullName: editForm.fullName,
        email: editForm.email || undefined,
        phone: editForm.phone || undefined,
        profile: {
          dob: editForm.dob,
          gender: editForm.gender,
          city: editForm.city,
          state: editForm.state,
          education: finalEdu,
          college: editForm.college,
          occupation: finalProf,
          annualIncome: editForm.annualIncome,
          maritalStatus: editForm.maritalStatus,
          familyChildrenStatus: editForm.familyChildrenStatus,
          disability: editForm.disability,
          disabilityDetails: editForm.disabilityDetails,
          disabilityVisible: editForm.disabilityVisible,
          diet: editForm.diet,
          drinkingHabit: editForm.drinkingHabit,
          smokingHabit: editForm.smokingHabit,
          interests: editForm.hobbies,
          hobbies: editForm.hobbies,
          aboutMe: editForm.aboutMe,
        },
      });
      await refreshCurrentUser();
      setShowEditModal(false);
      showToast('Profile saved & synced across website and Admin Panel!');
    } catch (err: any) {
      showToast(err.message || 'Failed to save profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const openAccountSettings = async () => {
    setShowSettingsModal(true);
    try {
      const res = await api.getUserSessions();
      setSessions(res.sessions || []);
    } catch {
      // ignore if not logged in via JWT
    }
  };

  return (
    <div className="flex flex-col min-h-[100dvh] sm:min-h-[780px] bg-sweet-canvas">
      <BrandHeader leftAction="back" />

      <main className="flex-1 px-4 lg:px-8 pb-24 space-y-3.5 overflow-y-auto max-w-4xl w-full mx-auto">
        {/* Glassy Profile Header Card */}
        <div className="bg-white/90 backdrop-blur-md rounded-[24px] p-4 shadow-[0_6px_22px_rgba(12,31,87,0.06)] border border-white flex items-center gap-3">
          <label className="relative w-16 h-16 shrink-0 cursor-pointer group">
            <img
              src={displayAvatar}
              alt={displayName}
              className="w-full h-full rounded-full object-cover border-2 border-[#ec0075]"
            />
            <span className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-sweet-btn text-white flex items-center justify-center ring-2 ring-white shadow group-hover:scale-110 transition">
              <Camera className="w-3 h-3" />
            </span>
            <input type="file" accept="image/*" className="hidden" onChange={handleSelectAvatar} />
          </label>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1">
              <h1 className="text-[17px] font-extrabold text-[#0c1f57] truncate">{displayName}</h1>
              {currentUser?.verifiedBadge && (
                <BadgeCheck className="w-4 h-4 text-white fill-emerald-500 shrink-0" />
              )}
            </div>
            <p className="text-[11px] font-semibold text-[#0c1f57]/65 flex items-center gap-1 truncate mt-0.5">
              <MapPin className="w-3 h-3 text-[#ec0075] shrink-0" />
              {displayMemberId} • {displayCity}
            </p>
            <div className="flex items-center gap-2 mt-1.5 flex-wrap">
              <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-pink-50 text-[#ec0075] border border-pink-200">
                {activePlan.name}
              </span>
              <button
                onClick={() => setPreviewMode(!previewMode)}
                className="text-[11px] font-bold text-[#0a4bb5] hover:underline flex items-center gap-1"
              >
                <Eye className="w-3 h-3" />
                {previewMode ? 'Exit Preview' : 'Preview Public'}
              </button>
              {isRealPhotoUrl(currentUser?.avatarUrl) && (
                <button
                  type="button"
                  disabled={uploadingAvatar}
                  onClick={handleDeleteAvatar}
                  className="text-[11px] font-bold text-rose-600 hover:underline flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" />
                  Remove Photo
                </button>
              )}
            </div>
          </div>

          <CircularProgress
            percent={profileCompleteness}
            size={62}
            strokeWidth={5}
            label={`${profileCompleteness}%`}
            subLabel="Complete"
          />
        </div>

        {/* Avatar Preview & Confirm Upload Bar */}
        {avatarFile && (
          <div className="bg-white rounded-2xl p-3 border border-pink-200 flex items-center justify-between gap-2 shadow-sm">
            <span className="text-xs font-bold text-[#0c1f57] truncate">
              Preview ready: {avatarFile.name}
            </span>
            <div className="flex gap-1.5 shrink-0">
              <button
                onClick={() => { setAvatarFile(null); setAvatarPreview(null); }}
                className="px-3 py-1.5 rounded-full bg-slate-100 text-xs font-bold text-slate-600"
              >
                Cancel
              </button>
              <button
                disabled={uploadingAvatar}
                onClick={handleUploadAvatar}
                className="px-3.5 py-1.5 rounded-full bg-sweet-btn text-white text-xs font-bold flex items-center gap-1"
              >
                {uploadingAvatar ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Save Photo'}
              </button>
            </div>
          </div>
        )}

        {/* Multiple Profile Photos Gallery */}
        <div className="bg-white/95 rounded-2xl p-4 shadow-sm border border-white space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-extrabold text-[#0c1f57]">
                My Photos ({(currentUser?.profile?.photos || []).length} / {platformSettings.max_profile_photos || 6})
              </h2>
              <p className="text-[11px] text-slate-500">Upload 2–3+ photos from different angles &amp; choose your primary photo.</p>
            </div>
            <label className="px-3 py-1.5 rounded-full bg-sweet-btn text-white text-xs font-bold cursor-pointer flex items-center gap-1 shrink-0 shadow-xs">
              <Camera className="w-3.5 h-3.5" /> Add Photos
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={async (e) => {
                  const files = Array.from(e.target.files || []);
                  if (!files.length) return;
                  setUploadingAvatar(true);
                  try {
                    const res = await api.uploadMultiPhotos(files);
                    await refreshCurrentUser();
                    showToast(`${files.length} photo(s) uploaded (${res.storage === 's3' ? 'AWS S3' : 'Saved'})`);
                  } catch (err: any) {
                    showToast(err.message || 'Upload failed');
                  } finally {
                    setUploadingAvatar(false);
                    e.target.value = '';
                  }
                }}
              />
            </label>
          </div>
          {(currentUser?.profile?.photos || []).length > 0 && (
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {(currentUser?.profile?.photos || []).map((url: string, idx: number) => {
                const isPrimary = currentUser?.avatarUrl === url || (!currentUser?.avatarUrl && idx === 0);
                return (
                  <div key={url + idx} className={`relative aspect-square rounded-xl overflow-hidden border-2 ${isPrimary ? 'border-[#ec0075]' : 'border-slate-200'}`}>
                    <img src={url} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={async () => {
                        await api.setPrimaryPhoto(url);
                        await refreshCurrentUser();
                        showToast('Primary photo updated!');
                      }}
                      className={`absolute top-1 left-1 px-1.5 py-0.5 rounded-full text-[9px] font-extrabold ${isPrimary ? 'bg-[#ec0075] text-white' : 'bg-white/90 text-[#0c1f57]'}`}
                    >
                      {isPrimary ? '★ Primary' : '☆ Set'}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await api.deleteProfilePhoto(url);
                        await refreshCurrentUser();
                        showToast('Photo deleted');
                      }}
                      className="absolute top-1 right-1 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {previewMode ? (
          <div className="bg-white rounded-2xl p-4 border border-pink-200 space-y-2.5">
            <p className="text-xs font-bold text-[#ec0075] uppercase">Public Profile Preview</p>
            <p className="text-sm font-extrabold text-[#0c1f57]">
              {displayName} • {currentUser?.profile?.gender || onboarding.gender || 'Female'} • {currentUser?.profile?.height || onboarding.height}
            </p>
            <p className="text-[11px] font-bold text-[#ec0075]">
              Profile created by {currentUser?.profile?.profileFor === 'Brother' || currentUser?.profile?.profileFor === 'Sister' ? 'Sibling' : currentUser?.profile?.profileFor === 'Son' || currentUser?.profile?.profileFor === 'Daughter' || currentUser?.profile?.profileFor === 'Father' || currentUser?.profile?.profileFor === 'Mother' ? 'Parent' : currentUser?.profile?.profileFor === 'Doctor' ? 'Authorized Representative' : currentUser?.profile?.profileFor || onboarding.profileFor || 'Myself'}
            </p>
            <p className="text-xs text-[#0c1f57]/75">
              {currentUser?.profile?.education || onboarding.qualification} • {currentUser?.profile?.occupation || onboarding.occupation}
            </p>
            <p className="text-xs text-[#0c1f57]/80 pt-1">{currentUser?.profile?.aboutMe || onboarding.aboutMe}</p>
            {((currentUser?.profile?.interests || currentUser?.profile?.hobbies || onboarding.interests) || []).length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {(currentUser?.profile?.interests || currentUser?.profile?.hobbies || onboarding.interests || []).map((h: string) => (
                  <span key={h} className="px-2.5 py-0.5 rounded-full bg-pink-50 text-[#ec0075] text-[10px] font-bold border border-pink-100">
                    {h}
                  </span>
                ))}
              </div>
            )}
          </div>
        ) : (
          <>
            {/* User Bio & Personal Details Summary */}
            <div className="bg-white/95 rounded-2xl p-4 shadow-sm border border-white space-y-2">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-[#0c1f57]">My Bio &amp; Personal Info</h2>
                <span className="px-2.5 py-0.5 rounded-full bg-pink-50 text-[#ec0075] text-[10px] font-extrabold border border-pink-100">
                  Gender: {currentUser?.profile?.gender || onboarding.gender || 'Female'}
                </span>
              </div>
              <p className="text-xs text-[#0c1f57]/80 leading-relaxed">
                {currentUser?.profile?.aboutMe || onboarding.aboutMe || 'Add a short introduction in Edit Profile.'}
              </p>
              <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 text-[#0c1f57]/75">
                <div><span className="font-bold text-[#0c1f57]">Education:</span> {currentUser?.profile?.education || onboarding.qualification || '—'}</div>
                <div><span className="font-bold text-[#0c1f57]">Profession:</span> {currentUser?.profile?.occupation || onboarding.occupation || '—'}</div>
                <div><span className="font-bold text-[#0c1f57]">Religion:</span> {currentUser?.profile?.religion || onboarding.religion || '—'}</div>
                <div><span className="font-bold text-[#0c1f57]">Caste:</span> {currentUser?.profile?.caste || onboarding.caste || '—'}</div>
              </div>
              {((currentUser?.profile?.interests || currentUser?.profile?.hobbies || onboarding.interests) || []).length > 0 && (
                <div className="pt-1">
                  <p className="text-[11px] font-bold text-[#0c1f57] mb-1">Hobbies &amp; Interests</p>
                  <div className="flex flex-wrap gap-1.5">
                    {(currentUser?.profile?.interests || currentUser?.profile?.hobbies || onboarding.interests || []).map((h: string) => (
                      <span key={h} className="px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 text-[10px] font-bold border border-purple-100">
                        {h}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => {
                  setEditForm({
                    fullName: currentUser?.fullName || onboarding.fullName || '',
                    email: currentUser?.email || '',
                    phone: currentUser?.phone || '',
                    dob: currentUser?.profile?.dob || onboarding.dob || '',
                    gender: currentUser?.profile?.gender || onboarding.gender || 'Female',
                    city: currentUser?.profile?.city || onboarding.city || '',
                    state: currentUser?.profile?.state || onboarding.state || '',
                    education: currentUser?.profile?.education || onboarding.qualification || '',
                    college: currentUser?.profile?.college || '',
                    occupation: currentUser?.profile?.occupation || onboarding.occupation || '',
                    annualIncome: currentUser?.profile?.annualIncome || onboarding.annualIncome || '',
                    maritalStatus: currentUser?.profile?.maritalStatus || onboarding.maritalStatus || 'Never Married',
                    familyChildrenStatus: currentUser?.profile?.familyChildrenStatus || 'No Children',
                    disability: currentUser?.profile?.disability || 'No disability',
                    disabilityDetails: currentUser?.profile?.disabilityDetails || '',
                    disabilityVisible: currentUser?.profile?.disabilityVisible !== false,
                    diet: currentUser?.profile?.diet || onboarding.diet || 'Vegetarian',
                    drinkingHabit: currentUser?.profile?.drinkingHabit || 'Non-Alcoholic',
                    smokingHabit: currentUser?.profile?.smokingHabit || 'Non-Smoker',
                    hobbies: (currentUser?.profile?.interests || currentUser?.profile?.hobbies || onboarding.interests || []) as string[],
                    aboutMe: currentUser?.profile?.aboutMe || onboarding.aboutMe || '',
                  });
                  setShowEditModal(true);
                }}
                className="bg-white/95 rounded-2xl p-3 shadow-sm border border-white flex items-center justify-between gap-2 text-left"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-pink-50 text-[#ec0075] flex items-center justify-center shrink-0">
                    <Edit3 className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-extrabold text-[#0c1f57]">Edit Profile</div>
                    <div className="text-[10px] text-[#0c1f57]/60">Name, bio &amp; photo</div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#ec0075]" />
              </button>

              <button
                onClick={() => navigate('subscriptions')}
                className="bg-white/95 rounded-2xl p-3 shadow-sm border border-white flex items-center justify-between gap-2 text-left"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center shrink-0">
                    <Crown className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-extrabold text-[#0c1f57]">Subscription</div>
                    <div className="text-[10px] text-[#0c1f57]/60">Upgrade / Renew</div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-amber-500" />
              </button>
            </div>

            {/* Photo Privacy Controls */}
            <div className="bg-white/95 rounded-2xl p-4 shadow-sm border border-white space-y-2.5">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#ec0075]" />
                <h2 className="text-sm font-extrabold text-[#0c1f57]">Photo Privacy Controls</h2>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'all', label: 'Visible to All', icon: Users },
                    { id: 'subscribers', label: 'Subscribers Only', icon: Crown },
                    { id: 'request', label: 'On Request', icon: EyeOff },
                  ] as const
                ).map((opt) => {
                  const Icon = opt.icon;
                  const active = photoPrivacy === opt.id;
                  return (
                    <button
                      key={opt.id}
                      onClick={async () => {
                        setPhotoPrivacy(opt.id);
                        try {
                          await api.updateUserProfile({ profile: { privacy: { photoVisibility: opt.id, profileVisible: !profileHidden } } });
                        } catch { /* ignore */ }
                        showToast(`Photo privacy set to: ${opt.label}`);
                      }}
                      className={`relative py-2.5 px-2 rounded-2xl text-[11px] font-bold border flex flex-col items-center justify-center gap-1 transition ${
                        active ? 'bg-sweet-btn text-white border-transparent shadow-md' : 'bg-slate-50 text-[#0c1f57]/80 border-slate-200'
                      }`}
                    >
                      {active && (
                        <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-white text-[#ec0075] shadow flex items-center justify-center">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </span>
                      )}
                      <Icon className={`w-4 h-4 ${active && opt.id === 'subscribers' ? 'text-amber-300 fill-amber-300' : ''}`} />
                      <span className="leading-tight text-center">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Gradient Profile Activity Banner */}
            <div className="bg-gradient-to-r from-[#5b21b6] via-[#7c3aed] to-[#ec0075] rounded-2xl p-4 text-white shadow-md flex items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-1.5 text-sm font-extrabold">
                  <BarChart3 className="w-4 h-4 text-pink-200" />
                  <span>Profile Activity</span>
                </div>
                <p className="text-[11px] text-white/85 mt-0.5">
                  View recommended matches and profile insights
                </p>
              </div>
              <button
                onClick={() => navigate('matches')}
                className="bg-white text-[#0c1f57] text-xs font-extrabold px-3.5 py-1.5 rounded-full shadow flex items-center gap-1 shrink-0"
              >
                <span>View</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            {/* Identity Proof & Age Verification */}
            <div className="bg-white/95 rounded-2xl p-4 shadow-sm border border-white space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileCheck2 className="w-4 h-4 text-[#ec0075]" />
                  <h2 className="text-sm font-extrabold text-[#0c1f57]">Upload Your ID Proof</h2>
                </div>
                <div className="flex items-center gap-2">
                  {idProof && (
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                      idProof.status === 'Approved' ? 'bg-emerald-50 text-emerald-700' :
                      idProof.status === 'Rejected' ? 'bg-rose-50 text-rose-700' :
                      'bg-amber-50 text-amber-700'
                    }`}>
                      {idProof.status === 'Approved' ? 'Verified' : idProof.status}
                    </span>
                  )}
                  {idProof && idProof.status !== 'Approved' && (
                    <button
                      type="button"
                      onClick={async () => {
                        await api.deleteIdProof();
                        setIdProof(null);
                        setIdFile(null);
                        showToast('ID Proof submission removed');
                      }}
                      className="text-[10px] font-bold text-rose-600 hover:underline"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
              <p className="text-[11px] text-slate-500">
                Upload any ONE valid ID (Aadhaar, PAN, Driving Licence, Passport, or Voter ID). Stored privately for admin age verification only and never shown publicly.
              </p>
              {idProof?.status === 'Rejected' && idProof?.rejection_reason && (
                <p className="text-[11px] font-bold text-rose-600 bg-rose-50 px-3 py-1.5 rounded-xl">
                  Rejection Reason: {idProof.rejection_reason}
                </p>
              )}
              {idProof?.status !== 'Approved' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <select value={idDocType} onChange={(e) => setIdDocType(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 font-bold">
                    <option>Aadhaar Card</option>
                    <option>PAN Card</option>
                    <option>Driving Licence</option>
                    <option>Passport</option>
                    <option>Voter ID</option>
                  </select>
                  <input
                    maxLength={4}
                    placeholder="Last 4 digits (optional)"
                    value={idLast4}
                    onChange={(e) => setIdLast4(e.target.value.replace(/[^a-zA-Z0-9]/g, '').slice(0, 4))}
                    className="px-3 py-2 rounded-xl border border-slate-200 font-semibold"
                  />
                  <label className="px-3 py-2 rounded-xl border border-dashed border-pink-300 bg-pink-50/50 text-[#ec0075] font-bold flex items-center justify-center gap-1.5 cursor-pointer truncate">
                    <Upload className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{idFile ? idFile.name : 'Choose Document'}</span>
                    <input type="file" accept="image/*,.pdf" className="hidden" onChange={(e) => setIdFile(e.target.files?.[0] || null)} />
                  </label>
                </div>
              )}
              {idFile && idProof?.status !== 'Approved' && (
                <button
                  type="button"
                  disabled={uploadingId}
                  onClick={handleUploadIdProof}
                  className="bg-sweet-btn text-white text-xs font-bold px-4 py-2 rounded-full shadow flex items-center gap-1.5"
                >
                  {uploadingId ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileCheck2 className="w-3.5 h-3.5" />}
                  {uploadingId ? 'Uploading...' : 'Submit ID Proof for Verification'}
                </button>
              )}
            </div>

            {/* Payment History */}
            <div className="bg-white/95 rounded-2xl p-4 shadow-sm border border-white space-y-2.5">
              <div className="flex items-center gap-2">
                <Wallet className="w-4 h-4 text-[#ec0075]" />
                <h2 className="text-sm font-extrabold text-[#0c1f57]">Payment History</h2>
              </div>
              {payments.length === 0 ? (
                <p className="text-xs text-slate-400">No payments yet.</p>
              ) : (
                payments.slice(0, 2).map((pay) => (
                  <div key={pay.id} className="flex items-center justify-between text-xs py-1.5 border-b last:border-0 border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-amber-50 text-amber-500 flex items-center justify-center">
                        <Crown className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="font-extrabold text-[#0c1f57] uppercase">{pay.plan}</span>
                        <span className="block text-[10px] text-slate-500">{pay.transactionId} • {pay.date}</span>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-extrabold">₹{pay.amount}</span>
                  </div>
                ))
              )}
            </div>

            {/* Account Settings & Security */}
            <div className="bg-white/95 rounded-2xl p-3 shadow-sm border border-white divide-y divide-slate-100">
              <button
                onClick={openAccountSettings}
                className="w-full py-2.5 px-2 flex items-center justify-between text-xs font-bold text-[#0c1f57]"
              >
                <span className="flex items-center gap-2.5">
                  <Settings className="w-4 h-4 text-[#ec0075]" />
                  Account Settings, Password &amp; Security
                </span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>

              <button
                onClick={async () => {
                  const next = !profileHidden;
                  setProfileHidden(next);
                  try {
                    await api.updateUserProfile({ profile: { privacy: { photoVisibility: photoPrivacy, profileVisible: !next } } });
                  } catch { /* ignore */ }
                  showToast(next ? 'Profile hidden from search' : 'Profile is now visible');
                }}
                className="w-full py-2.5 px-2 flex items-center justify-between text-xs font-bold text-[#0c1f57]"
              >
                <span className="flex items-center gap-2.5">
                  <EyeOff className="w-4 h-4 text-slate-500" />
                  {profileHidden ? 'Unhide My Profile' : 'Hide My Profile Temporarily'}
                </span>
                <span className="text-[#ec0075]">{profileHidden ? 'Hidden' : 'Visible'}</span>
              </button>

              <button onClick={() => navigate('support')} className="w-full py-2.5 px-2 flex items-center justify-between text-xs font-bold text-[#0c1f57]">
                <span className="flex items-center gap-2.5">
                  <HelpCircle className="w-4 h-4 text-[#0a4bb5]" />
                  Help &amp; Support / FAQs
                </span>
              </button>

              <button onClick={logoutUser} className="w-full py-2.5 px-2 flex items-center gap-2.5 text-xs font-bold text-rose-600">
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </>
        )}
      </main>

      {/* Edit Profile Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <form onSubmit={handleSaveProfile} className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 space-y-3 max-h-[85vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-extrabold text-[#0c1f57]">Edit Profile Details</h3>
              <button type="button" onClick={() => setShowEditModal(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <div className="space-y-2.5 text-xs">
              <input required placeholder="Full Name" value={editForm.fullName} onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold" />
              <div className="grid grid-cols-2 gap-2">
                <input placeholder="Email" value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 font-semibold" />
                <input placeholder="Mobile" value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 font-semibold" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input placeholder="Date of Birth" value={editForm.dob} onChange={(e) => setEditForm({ ...editForm, dob: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 font-semibold" />
                <select value={editForm.gender} onChange={(e) => setEditForm({ ...editForm, gender: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 font-bold">
                  <option>Female</option>
                  <option>Male</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input placeholder="City" value={editForm.city} onChange={(e) => setEditForm({ ...editForm, city: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 font-semibold" />
                <input placeholder="State" value={editForm.state} onChange={(e) => setEditForm({ ...editForm, state: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 font-semibold" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500">Education Qualification</label>
                  <select
                    value={EDU_OPTIONS.includes(editForm.education) ? editForm.education : (editForm.education ? 'Others' : '')}
                    onChange={(e) => setEditForm({ ...editForm, education: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold"
                  >
                    <option value="">Select Education</option>
                    {EDU_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                  {(editForm.education === 'Others' || (editForm.education && !EDU_OPTIONS.includes(editForm.education))) && (
                    <input
                      placeholder="Enter custom qualification"
                      value={customEdu || (!EDU_OPTIONS.includes(editForm.education) ? editForm.education : '')}
                      onChange={(e) => { setCustomEdu(e.target.value); setEditForm({ ...editForm, education: 'Others' }); }}
                      className="w-full px-3 py-1.5 rounded-xl border border-pink-200 font-semibold mt-1"
                    />
                  )}
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500">College / University</label>
                  <input
                    placeholder="College / University name"
                    value={editForm.college}
                    onChange={(e) => setEditForm({ ...editForm, college: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500">Profession</label>
                  <select
                    value={PROF_OPTIONS.includes(editForm.occupation) ? editForm.occupation : (editForm.occupation ? 'Other' : '')}
                    onChange={(e) => setEditForm({ ...editForm, occupation: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold"
                  >
                    <option value="">Select Profession</option>
                    {PROF_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                  {(editForm.occupation === 'Other' || (editForm.occupation && !PROF_OPTIONS.includes(editForm.occupation))) && (
                    <input
                      placeholder="Enter custom profession"
                      value={customProf || (!PROF_OPTIONS.includes(editForm.occupation) ? editForm.occupation : '')}
                      onChange={(e) => { setCustomProf(e.target.value); setEditForm({ ...editForm, occupation: 'Other' }); }}
                      className="w-full px-3 py-1.5 rounded-xl border border-pink-200 font-semibold mt-1"
                    />
                  )}
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500">Annual Income</label>
                  <input
                    placeholder="e.g. ₹8-12 LPA"
                    value={editForm.annualIncome}
                    onChange={(e) => setEditForm({ ...editForm, annualIncome: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500">Marital Status</label>
                  <select
                    value={editForm.maritalStatus}
                    onChange={(e) => setEditForm({ ...editForm, maritalStatus: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold"
                  >
                    {MARITAL_OPTIONS.map((o) => <option key={o}>{o}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500">Family Children Status</label>
                  <select
                    value={editForm.familyChildrenStatus}
                    onChange={(e) => setEditForm({ ...editForm, familyChildrenStatus: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold"
                  >
                    {FAMILY_CHILDREN_OPTIONS.map((o) => <option key={o}>{o}</option>)}
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-bold text-slate-500">Disability Information</label>
                  <label className="flex items-center gap-1 text-[10px] font-bold text-[#0c1f57]">
                    <input
                      type="checkbox"
                      checked={editForm.disabilityVisible}
                      onChange={(e) => setEditForm({ ...editForm, disabilityVisible: e.target.checked })}
                    />
                    Show on public profile
                  </label>
                </div>
                <select
                  value={editForm.disability}
                  onChange={(e) => setEditForm({ ...editForm, disability: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold"
                >
                  {DISABILITY_OPTIONS.map((o) => <option key={o}>{o}</option>)}
                </select>
                {editForm.disability !== 'No disability' && editForm.disability !== 'Prefer not to disclose' && (
                  <input
                    placeholder="Optional additional details"
                    value={editForm.disabilityDetails}
                    onChange={(e) => setEditForm({ ...editForm, disabilityDetails: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-xl border border-slate-200 font-semibold mt-1"
                  />
                )}
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500">Hobbies &amp; Interests</label>
                <div className="flex flex-wrap gap-1.5">
                  {HOBBY_OPTIONS.map((h) => {
                    const active = editForm.hobbies.includes(h);
                    return (
                      <button
                        key={h}
                        type="button"
                        onClick={() =>
                          setEditForm({
                            ...editForm,
                            hobbies: active ? editForm.hobbies.filter((x) => x !== h) : [...editForm.hobbies, h],
                          })
                        }
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                          active ? 'bg-[#ec0075] text-white border-[#ec0075]' : 'bg-slate-50 text-slate-600 border-slate-200'
                        }`}
                      >
                        {h}
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-1.5 mt-1">
                  <input
                    placeholder="Add custom hobby (e.g. Yoga)"
                    value={customHobby}
                    onChange={(e) => setCustomHobby(e.target.value)}
                    className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 font-semibold"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (customHobby.trim() && !editForm.hobbies.includes(customHobby.trim())) {
                        setEditForm({ ...editForm, hobbies: [...editForm.hobbies, customHobby.trim()] });
                        setCustomHobby('');
                      }
                    }}
                    className="px-3 py-1.5 rounded-xl bg-pink-50 text-[#ec0075] font-bold"
                  >
                    Add
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500">Eating Habit</label>
                  <select
                    value={editForm.diet}
                    onChange={(e) => setEditForm({ ...editForm, diet: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold"
                  >
                    <option value="Vegetarian">Vegetarian</option>
                    <option value="Non-Vegetarian">Non-Vegetarian</option>
                    <option value="Eggetarian">Eggetarian</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500">Drinking Habit</label>
                  <select
                    value={editForm.drinkingHabit}
                    onChange={(e) => setEditForm({ ...editForm, drinkingHabit: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold"
                  >
                    <option value="Non-Alcoholic">Non-Alcoholic</option>
                    <option value="Occasionally">Occasionally</option>
                    <option value="Alcoholic">Alcoholic</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500">Smoking Habit</label>
                  <select
                    value={editForm.smokingHabit}
                    onChange={(e) => setEditForm({ ...editForm, smokingHabit: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold"
                  >
                    <option value="Non-Smoker">Non-Smoker</option>
                    <option value="Smoker">Smoker</option>
                  </select>
                </div>
              </div>
              <textarea rows={2} placeholder="About Me" value={editForm.aboutMe} onChange={(e) => setEditForm({ ...editForm, aboutMe: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold resize-none" />
            </div>
            <button disabled={savingProfile} type="submit" className="w-full bg-sweet-btn text-white font-bold py-3 rounded-full text-xs shadow">
              {savingProfile ? 'Saving...' : 'Save Changes to Database'}
            </button>
          </form>
        </div>
      )}

      {/* Account Settings Modal (Password, Sessions, Logout All, Delete) */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-extrabold text-[#0c1f57] flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#ec0075]" /> Account Settings &amp; Security
              </h3>
              <button onClick={() => setShowSettingsModal(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (passForm.newPassword !== passForm.confirmPassword) {
                  showToast('Passwords do not match');
                  return;
                }
                try {
                  const res = await api.changeUserPassword(passForm.currentPassword, passForm.newPassword);
                  showToast(res.message);
                  setPassForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
                } catch (err: any) {
                  showToast(err.message);
                }
              }}
              className="space-y-2 bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 text-xs"
            >
              <div className="font-extrabold text-[#0c1f57] flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-[#ec0075]" /> Change Password
              </div>
              <input type="password" placeholder="Current Password" value={passForm.currentPassword} onChange={(e) => setPassForm({ ...passForm, currentPassword: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white" />
              <input type="password" required minLength={6} placeholder="New Password (min 6 chars)" value={passForm.newPassword} onChange={(e) => setPassForm({ ...passForm, newPassword: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white" />
              <input type="password" required minLength={6} placeholder="Confirm New Password" value={passForm.confirmPassword} onChange={(e) => setPassForm({ ...passForm, confirmPassword: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white" />
              <button type="submit" className="w-full bg-sweet-btn text-white font-bold py-2 rounded-full">Update Password</button>
            </form>

            <div className="space-y-2 text-xs">
              <div className="font-extrabold text-[#0c1f57]">Active Sessions ({sessions.length})</div>
              {sessions.map((s) => (
                <div key={s.id} className="p-2 rounded-xl bg-slate-50 border border-slate-100 flex justify-between">
                  <span className="truncate max-w-[200px]">{s.device_info}</span>
                  <span className="text-emerald-600 font-bold">Active</span>
                </div>
              ))}
              <button
                onClick={async () => {
                  try {
                    await api.logoutAllDevices();
                    logoutUser();
                  } catch {
                    logoutUser();
                  }
                }}
                className="w-full py-2 rounded-xl bg-amber-50 text-amber-700 font-bold"
              >
                Logout from All Devices
              </button>
              <button
                onClick={async () => {
                  if (!window.confirm('Permanently delete your account?')) return;
                  try {
                    await api.deleteUserAccount();
                    logoutUser();
                  } catch (err: any) {
                    showToast(err.message);
                  }
                }}
                className="w-full py-2 rounded-xl bg-rose-50 text-rose-600 font-bold flex items-center justify-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete Account
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
