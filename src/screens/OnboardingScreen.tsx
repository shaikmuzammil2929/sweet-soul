import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Check,
  CheckCircle2,
  GraduationCap,
  Heart,
  Loader2,
  Sparkles,
  Upload,
  Utensils,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PHOTOS } from '../data/mockData';
import { api, getUserToken } from '../services/api';

const INTEREST_CATEGORIES: Record<string, string[]> = {
  'Hobbies & Interests': [
    'Acting',
    'Adventure Sports',
    'Alternative Healing / Medicine',
    'Art / Handicraft',
    'Astrology',
    'Baking',
    'Bike / Car Enthusiast',
    'Photography',
    'Cooking',
    'Gardening',
    'Travelling',
  ],
  Music: [
    'Bhangra',
    'Bluegrass',
    'Blues',
    'Christian / Gospel',
    'Classical',
    'Classical - Carnatic',
    'Country',
    'Devotional',
    'Sufi & Qawwali',
    'Bollywood / Indie',
  ],
  Reading: [
    'Autobiographies / Biographies',
    'Business / Professional',
    'Classics',
    'Comics / Graphic Novels',
    'Fantasy',
    'Fiction',
    'History',
    'Poetry',
    'Self-Help',
  ],
  'Movies And TV Shows': [
    'Action',
    'Anime',
    'Classics',
    'Comedy',
    'Documentaries',
    'Drama',
    'Epics',
    'Fantasy',
    'Horror',
    'Movie Fanatic',
  ],
  'Sports And Fitness': [
    'Aerobics',
    'Archery',
    'Badminton',
    'Baseball',
    'Basketball',
    'Billiards / Snooker / Pool',
    'Bowling',
    'Boxing',
    'Cricket',
    'Cycling',
    'Yoga & Meditation',
  ],
  Food: [
    'American',
    'Arabic',
    'Bengali',
    'Chinese',
    'Continental',
    'Fast Food',
    'French',
    'Greek',
    'Hyderabadi',
    'Mughlai',
    'South Indian',
  ],
  'Spoken Languages': [
    'Arabic',
    'Assamese',
    'Bengali',
    'Bhojpuri',
    'English',
    'French',
    'German',
    'Gujarati',
    'Hindi',
    'Kannada',
    'Malayalam',
    'Marathi',
    'Tamil',
    'Telugu',
    'Urdu',
  ],
};

const RELIGIONS = [
  'Hindu',
  'Muslim - Sunni',
  'Muslim - Shia',
  'Christian',
  'Sikh',
  'Jain',
  'Buddhist',
  'Parsi',
  'Other',
];

const CASTES_BY_RELIGION: Record<string, string[]> = {
  'Muslim - Sunni': ['Muslim - Sheikh', 'Muslim - Syed', 'Muslim - Pathan', 'Muslim - Ansari', 'Muslim - Qureshi', 'Caste No Bar'],
  'Muslim - Shia': ['Muslim - Syed', 'Muslim - Sheikh', 'Muslim - Khoja', 'Caste No Bar'],
  Hindu: ['Iyer', 'Iyengar', 'Reddy', 'Kamma', 'Kapu', 'Brahmin', 'Nair', 'Maratha', 'Rajput', 'Agarwal', 'Caste No Bar'],
  Christian: ['Roman Catholic', 'Protestant', 'Syrian Christian', 'CSI', 'Caste No Bar'],
};

const STATES_INDIA = [
  'Andhra Pradesh',
  'Telangana',
  'Tamil Nadu',
  'Karnataka',
  'Maharashtra',
  'Kerala',
  'Delhi NCR',
  'Gujarat',
  'Uttar Pradesh',
  'West Bengal',
];

const CITIES_BY_STATE: Record<string, string[]> = {
  'Andhra Pradesh': ['Guntur', 'Vijayawada', 'Visakhapatnam', 'Tirupati', 'Anantapur', 'Kurnool'],
  Telangana: ['Hyderabad', 'Warangal', 'Nizamabad', 'Miryalaguda', 'Karimnagar'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Salem', 'Trichy'],
  Karnataka: ['Bengaluru', 'Mysuru', 'Mangaluru', 'Hubballi'],
  Maharashtra: ['Mumbai', 'Pune', 'Nagpur', 'Nashik'],
};

export const OnboardingScreen: React.FC = () => {
  const {
    currentUser,
    onboarding,
    updateOnboarding,
    profiles,
    religions,
    navigate,
    refreshCurrentUser,
    refreshMatchesFromDb,
    showToast,
    platformSettings,
  } = useApp();

  // Steps 1-5 = Guided Registration, 6 = Congrats, 7 = Photo, 8 = Interests, 9 = Eating Habit & College/Org
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);

  // Step 1 DOB pieces
  const [dobDay, setDobDay] = useState('29');
  const [dobMonth, setDobMonth] = useState('May');
  const [dobYear, setDobYear] = useState('1999');

  // Step 2 Religion extras
  const [anyCaste, setAnyCaste] = useState(false);

  // Step 4 Employment + Currency
  const [employmentType, setEmploymentType] = useState('Private Sector');
  const [incomeCurrency, setIncomeCurrency] = useState('INR - India');

  // Step 5 Family details & wealth
  const [familyStructure, setFamilyStructure] = useState<'Nuclear' | 'Joint' | 'Extended'>('Nuclear');
  const [fatherOccupation, setFatherOccupation] = useState('');
  const [motherOccupation, setMotherOccupation] = useState('');
  const [siblingsInfo, setSiblingsInfo] = useState('');
  const [familyNotes, setFamilyNotes] = useState('');
  const [familyWealth, setFamilyWealth] = useState('');
  const [disability, setDisability] = useState('No disability');
  const [disabilityDetails, setDisabilityDetails] = useState('');
  const [disabilityVisible, setDisabilityVisible] = useState(true);
  const [familyChildrenStatus, setFamilyChildrenStatus] = useState('No Children');
  const [customQualification, setCustomQualification] = useState('');
  const [customProfession, setCustomProfession] = useState('');
  const [showWelcomePopup, setShowWelcomePopup] = useState(false);

  // Step 7 Hobbies & Food / Habits (before Photo Upload)
  const [activeInterestTab, setActiveInterestTab] = useState('Hobbies & Interests');
  const [selectedInterests, setSelectedInterests] = useState<string[]>(onboarding.interests || []);
  const [showAllChips, setShowAllChips] = useState(false);
  const [customHobby, setCustomHobby] = useState('');
  const [drinkingHabit, setDrinkingHabit] = useState('Non-Alcoholic');
  const [smokingHabit, setSmokingHabit] = useState('Non-Smoker');

  // Step 8 Multi-Photo Upload
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [showDullModal, setShowDullModal] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>(currentUser?.profile?.photos || (currentUser?.avatarUrl ? [currentUser.avatarUrl] : []));
  const [primaryPhoto, setPrimaryPhoto] = useState<string>(currentUser?.avatarUrl || '');

  // Step 9 ID Proof Upload
  const [idDocType, setIdDocType] = useState('Aadhaar Card');
  const [idLast4, setIdLast4] = useState('');
  const [idFile, setIdFile] = useState<File | null>(null);
  const [idPreview, setIdPreview] = useState<string | null>(null);
  const [uploadingId, setUploadingId] = useState(false);

  const progressMap: Record<number, number> = { 1: 20, 2: 40, 3: 60, 4: 70, 5: 90 };
  const stepTitleMap: Record<number, string> = {
    1: 'Personal Details (1/5)',
    2: 'Religious Details (2/5)',
    3: 'Location Details (3/5)',
    4: 'Professional Details (4/5)',
    5: 'Additional Details (5/5)',
  };

  const persistProfileToBackend = async (extra: Record<string, any> = {}) => {
    if (!getUserToken()) return;
    try {
      await api.updateUserProfile({
        fullName: onboarding.fullName,
        profileFor: onboarding.profileFor === 'For Myself' ? 'Myself' : onboarding.profileFor,
        creatorName: onboarding.creatorName || onboarding.fullName,
        gender: onboarding.gender,
        dob: `${dobDay} ${dobMonth} ${dobYear}`,
        religion: onboarding.religion,
        caste: onboarding.caste,
        subcaste: onboarding.subCaste,
        willingAnyCaste: anyCaste,
        country: onboarding.country,
        state: onboarding.state,
        city: onboarding.city,
        education: onboarding.qualification,
        college: onboarding.college,
        organization: onboarding.company,
        occupation: onboarding.occupation,
        annualIncome: onboarding.annualIncome,
        familyType: `${familyStructure} • ${onboarding.familyType || 'Middle class'}`,
        fatherOccupation,
        motherOccupation,
        siblings: siblingsInfo,
        familyNotes,
        diet: onboarding.diet,
        drinkingHabit,
        smokingHabit,
        aboutMe: onboarding.aboutMe,
        preferences: {
          interests: selectedInterests,
          employmentType,
          familyWealth,
          ...extra,
        },
      });
      await Promise.all([refreshCurrentUser(), refreshMatchesFromDb()]);
    } catch {
      // keep local state if offline
    }
  };

  const handleNext = async () => {
    if (step === 1) {
      updateOnboarding({ dob: `${dobDay} ${dobMonth} ${dobYear}` });
    }
    if (step === 5) {
      setSaving(true);
      await persistProfileToBackend();
      setSaving(false);
      setStep(6);
      return;
    }
    if (step < 9) {
      setStep(step + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleMultiPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const maxPhotos = Number(platformSettings.max_profile_photos || 6);
    if (uploadedPhotos.length + files.length > maxPhotos) {
      showToast(`Maximum ${maxPhotos} profile photos allowed.`);
      return;
    }
    setUploadingPhoto(true);
    try {
      if (getUserToken()) {
        const res = await api.uploadMultiPhotos(files);
        setUploadedPhotos(res.photos || []);
        if (!primaryPhoto && res.photos?.[0]) setPrimaryPhoto(res.photos[0]);
        await refreshCurrentUser();
      } else {
        const localUrls = files.map((f) => URL.createObjectURL(f));
        setUploadedPhotos((prev) => [...prev, ...localUrls]);
      }
      showToast(`${files.length} photo(s) uploaded successfully!`);
      setShowDullModal(false);
    } catch (err: any) {
      showToast(err.message || 'Photo upload failed');
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const handleSetPrimaryPhoto = async (url: string) => {
    setPrimaryPhoto(url);
    if (getUserToken()) {
      try {
        await api.setPrimaryPhoto(url);
        await refreshCurrentUser();
        showToast('Primary profile photo updated!');
      } catch (err: any) {
        showToast(err.message || 'Could not update primary photo');
      }
    }
  };

  const handleRemoveUploadedPhoto = async (url: string) => {
    setUploadedPhotos((prev) => prev.filter((p) => p !== url));
    if (getUserToken()) {
      try {
        const res = await api.deleteProfilePhoto(url);
        setUploadedPhotos(res.photos || []);
        await refreshCurrentUser();
        showToast('Photo removed');
      } catch { /* ignore */ }
    }
  };

  const handleFinishAll = async () => {
    setSaving(true);
    try {
      updateOnboarding({ interests: selectedInterests });
      if (idFile && getUserToken()) {
        setUploadingId(true);
        try {
          await api.submitIdProof(idDocType, idLast4, idFile);
        } catch (err: any) {
          showToast(err?.message || 'ID proof upload skipped; you can retry in My Profile.');
        } finally {
          setUploadingId(false);
        }
      }
      await persistProfileToBackend({
        interests: selectedInterests,
        college: onboarding.college,
        organization: onboarding.company,
        fatherOccupation,
        motherOccupation,
        siblings: siblingsInfo,
        familyNotes,
        disability,
        disabilityDetails,
        disabilityVisible,
        familyChildrenStatus,
        drinkingHabit,
        smokingHabit,
      });
      setShowWelcomePopup(true);
    } catch (err: any) {
      showToast(err?.message || 'Could not complete registration. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const generateBio = () => {
    const bio = `I am a ${onboarding.occupation || 'professional'} with a ${
      onboarding.qualification || "Bachelor's"
    } degree currently living in ${onboarding.city || 'India'}. Looking for a caring, understanding, and family-oriented life partner.`;
    updateOnboarding({ aboutMe: bio });
  };

  const toggleInterest = (item: string) => {
    setSelectedInterests((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  // Registration Completed Welcome Modal (must render before early step returns)
  if (showWelcomePopup) {
    return (
      <div className="fixed inset-0 z-50 bg-[#0c1f57]/60 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-[32px] bg-gradient-to-b from-white via-[#fff5fb] to-[#fde5f3] p-6 shadow-2xl border-2 border-pink-200 text-center space-y-4 animate-bounce-once">
          <div className="w-20 h-20 mx-auto rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/30">
            <CheckCircle2 className="w-11 h-11" />
          </div>
          <h2 className="text-xl font-extrabold text-[#0c1f57]">
            Welcome to Sweet Souls Matrimony!
          </h2>
          <p className="text-xs font-semibold text-[#0c1f57]/75">
            Your profile has been successfully created and saved.
          </p>
          <div className="bg-white rounded-2xl p-3 border border-pink-200 shadow-xs">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#ec0075]">
              Your Registration Number
            </span>
            <p className="text-lg font-extrabold text-[#0c1f57] tracking-wide mt-0.5">
              {currentUser?.memberId || 'SSM000001'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setShowWelcomePopup(false);
              navigate('subscriptions');
            }}
            className="w-full bg-sweet-btn text-white font-extrabold text-sm py-3.5 rounded-full shadow-lg shadow-pink-500/30"
          >
            Explore Membership Plans
          </button>
          <button
            type="button"
            onClick={() => {
              setShowWelcomePopup(false);
              navigate('home');
            }}
            className="w-full text-xs font-bold text-[#0c1f57]/70 hover:underline py-1"
          >
            Continue to Home
          </button>
        </div>
      </div>
    );
  }

  // STEP 6: Congratulations Screen
  if (step === 6) {
    return (
      <div className="flex flex-col min-h-[100dvh] sm:min-h-[780px] bg-sweet-canvas px-6 py-10 items-center justify-center text-center">
        <div className="w-24 h-24 rounded-full bg-emerald-500/15 flex items-center justify-center mb-5 relative">
          <div className="w-16 h-16 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/30">
            <Check className="w-9 h-9 stroke-[3]" />
          </div>
          <Sparkles className="w-6 h-6 text-amber-400 absolute -top-1 -right-1" />
        </div>
        <h1 className="text-2xl font-extrabold text-[#0c1f57]">
          Congratulations! Your profile has been created!
        </h1>
        <p className="text-sm font-medium text-[#0c1f57]/75 mt-3 max-w-xs leading-relaxed">
          Next, select your hobbies &amp; lifestyle, upload multiple profile photos, and optionally verify your ID proof.
        </p>
        <div className="mt-8 w-full max-w-xs space-y-2">
          <button
            type="button"
            onClick={() => setStep(7)}
            className="w-full bg-sweet-btn text-white font-bold text-sm py-3.5 rounded-full shadow-lg shadow-pink-500/30"
          >
            Continue to Hobbies &amp; Lifestyle
          </button>
          <button
            type="button"
            onClick={() => setStep(5)}
            className="w-full text-xs font-bold text-[#0c1f57]/70 py-1.5"
          >
            ← Back to Family &amp; Details
          </button>
        </div>
      </div>
    );
  }

  // STEP 7: Hobbies, Interests & Eating Habit (moved BEFORE Photo Upload; no duplicate College/Org)
  if (step === 7) {
    const tabs = Object.keys(INTEREST_CATEGORIES);
    const currentChips = INTEREST_CATEGORIES[activeInterestTab] || [];
    const visibleChips = showAllChips ? currentChips : currentChips.slice(0, 8);

    return (
      <div className="flex flex-col min-h-[100dvh] sm:min-h-[780px] bg-sweet-canvas">
        <div className="bg-sweet-header px-4 py-4 flex items-center justify-between text-white shadow-md">
          <button type="button" onClick={() => setStep(6)} className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h1 className="text-base font-extrabold">Hobbies, Interests &amp; Lifestyle</h1>
          <span className="text-[11px] font-extrabold bg-white/20 px-2.5 py-0.5 rounded-full">Step 7/9</span>
        </div>

        <div className="flex gap-3 overflow-x-auto no-scrollbar px-4 pt-3 pb-2 bg-white border-b border-pink-100">
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => { setActiveInterestTab(tab); setShowAllChips(false); }}
              className={`text-xs font-extrabold whitespace-nowrap pb-2 border-b-2 transition ${
                activeInterestTab === tab
                  ? 'border-[#ec0075] text-[#ec0075]'
                  : 'border-transparent text-[#0c1f57]/60'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex-1 px-5 py-5 overflow-y-auto space-y-5">
          <div className="space-y-3">
            <h2 className="text-sm font-extrabold text-[#0c1f57]">Choose {activeInterestTab}</h2>
            <div className="flex flex-wrap gap-2">
              {visibleChips.map((chip) => {
                const active = selectedInterests.includes(chip);
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => toggleInterest(chip)}
                    className={`px-3.5 py-2 rounded-full text-xs font-bold border transition ${
                      active
                        ? 'bg-sweet-btn text-white border-transparent shadow-sm'
                        : 'bg-white text-[#0c1f57] border-pink-200 hover:border-[#ec0075]'
                    }`}
                  >
                    {chip}
                  </button>
                );
              })}
            </div>
            {currentChips.length > 8 && (
              <button
                type="button"
                onClick={() => setShowAllChips(!showAllChips)}
                className="text-xs font-extrabold text-[#ec0075]"
              >
                {showAllChips ? 'Show less' : 'Show more'}
              </button>
            )}
            <div className="flex gap-2 pt-1">
              <input
                value={customHobby}
                onChange={(e) => setCustomHobby(e.target.value)}
                placeholder="Add custom hobby (e.g. Yoga, Painting)"
                className="flex-1 bg-white border border-pink-200 rounded-full px-4 py-2 text-xs font-semibold text-[#0c1f57]"
              />
              <button
                type="button"
                onClick={() => {
                  if (customHobby.trim() && !selectedInterests.includes(customHobby.trim())) {
                    setSelectedInterests((prev) => [...prev, customHobby.trim()]);
                    setCustomHobby('');
                  }
                }}
                className="px-4 py-2 rounded-full bg-pink-50 border border-pink-200 text-xs font-extrabold text-[#ec0075]"
              >
                + Add
              </button>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-4 border border-pink-100 shadow-xs space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-pink-50 text-[#ec0075] flex items-center justify-center">
                <Utensils className="w-4 h-4" />
              </div>
              <h2 className="text-sm font-extrabold text-[#0c1f57]">Food &amp; Habits</h2>
            </div>

            <div>
              <label className="text-[11px] font-bold text-[#0c1f57]/75 block mb-1.5">Eating Habit</label>
              <div className="flex flex-wrap gap-2">
                {(['Vegetarian', 'Non-Vegetarian', 'Eggetarian'] as const).map((habit) => (
                  <button
                    key={habit}
                    type="button"
                    onClick={() => updateOnboarding({ diet: habit })}
                    className={`px-4 py-2 rounded-full text-xs font-extrabold border transition ${
                      onboarding.diet === habit
                        ? 'bg-sweet-btn text-white border-transparent shadow-sm'
                        : 'bg-white text-[#0c1f57] border-pink-200'
                    }`}
                  >
                    {habit}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-[#0c1f57]/75 block mb-1.5">Drinking Habit</label>
              <div className="flex flex-wrap gap-2">
                {(['Non-Alcoholic', 'Occasionally', 'Alcoholic'] as const).map((habit) => (
                  <button
                    key={habit}
                    type="button"
                    onClick={() => setDrinkingHabit(habit)}
                    className={`px-4 py-2 rounded-full text-xs font-extrabold border transition ${
                      drinkingHabit === habit
                        ? 'bg-sweet-btn text-white border-transparent shadow-sm'
                        : 'bg-white text-[#0c1f57] border-pink-200'
                    }`}
                  >
                    {habit}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-[#0c1f57]/75 block mb-1.5">Smoking Habit</label>
              <div className="flex flex-wrap gap-2">
                {(['Non-Smoker', 'Smoker'] as const).map((habit) => (
                  <button
                    key={habit}
                    type="button"
                    onClick={() => setSmokingHabit(habit)}
                    className={`px-4 py-2 rounded-full text-xs font-extrabold border transition ${
                      smokingHabit === habit
                        ? 'bg-sweet-btn text-white border-transparent shadow-sm'
                        : 'bg-white text-[#0c1f57] border-pink-200'
                    }`}
                  >
                    {habit}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="p-5 bg-white border-t border-pink-100 space-y-2">
          <button
            type="button"
            onClick={() => setStep(8)}
            className="w-full bg-sweet-btn text-white font-bold text-sm py-3.5 rounded-full shadow-md shadow-pink-500/30"
          >
            Continue to Photo Upload ({selectedInterests.length} hobbies selected)
          </button>
          <button
            type="button"
            onClick={() => setStep(6)}
            className="w-full text-xs font-bold text-[#0c1f57]/70 py-1"
          >
            ← Back
          </button>
        </div>
      </div>
    );
  }

  // STEP 8: Multi-Photo Upload (2-3+ photos from different angles, Set Primary, Delete)
  if (step === 8) {
    const maxPhotos = Number(platformSettings.max_profile_photos || 6);
    return (
      <div className="flex flex-col min-h-[100dvh] sm:min-h-[780px] bg-sweet-canvas">
        <div className="bg-sweet-header px-4 py-4 flex items-center justify-between text-white shadow-md">
          <button type="button" onClick={() => setStep(7)} className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h1 className="text-base font-extrabold">Upload Profile Photos</h1>
          <span className="text-[11px] font-extrabold bg-white/20 px-2.5 py-0.5 rounded-full">Step 8/9</span>
        </div>

        <div className="flex-1 px-5 py-5 flex flex-col justify-between space-y-4 overflow-y-auto">
          <div className="space-y-4">
            <p className="text-center text-xs font-semibold text-[#0c1f57]/75">
              Upload at least <span className="font-extrabold text-[#ec0075]">2–3 clear photos</span> from different angles (max {maxPhotos}).
            </p>

            {uploadedPhotos.length > 0 && (
              <div className="bg-white rounded-3xl p-4 shadow-sm border border-pink-100 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-extrabold text-[#0c1f57]">
                    Uploaded Photos ({uploadedPhotos.length} / {maxPhotos})
                  </h2>
                  <span className="text-[10px] font-bold text-[#ec0075]">Tap ★ to set primary photo</span>
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  {uploadedPhotos.map((url, idx) => {
                    const isPrimary = primaryPhoto === url || (!primaryPhoto && idx === 0);
                    return (
                      <div key={url + idx} className={`relative aspect-square rounded-2xl overflow-hidden border-2 ${isPrimary ? 'border-[#ec0075]' : 'border-slate-200'}`}>
                        <img src={url} alt={`Photo ${idx + 1}`} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => handleSetPrimaryPhoto(url)}
                          className={`absolute top-1 left-1 px-1.5 py-0.5 rounded-full text-[9px] font-extrabold ${isPrimary ? 'bg-[#ec0075] text-white' : 'bg-white/90 text-[#0c1f57]'}`}
                        >
                          {isPrimary ? '★ Primary' : '☆ Primary'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveUploadedPhoto(url)}
                          aria-label="Remove photo"
                          className="absolute top-1 right-1 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center shadow"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="bg-white rounded-3xl p-4 shadow-sm border border-pink-100 text-center">
              <p className="text-sm font-extrabold text-emerald-700 mb-3">Photos you can upload</p>
              <div className="relative w-28 h-28 mx-auto rounded-2xl overflow-hidden border-2 border-emerald-400">
                <img src={PHOTOS.rohit} alt="Clear front-facing solo" className="w-full h-full object-cover" />
                <span className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </span>
              </div>
              <p className="text-xs font-bold text-[#0c1f57] mt-2">Clear front-facing solo photos</p>
            </div>
          </div>

          <div className="space-y-2.5">
            <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={handleMultiPhotoUpload} />
            <button
              type="button"
              disabled={uploadingPhoto}
              onClick={() => fileRef.current?.click()}
              className="w-full bg-white border-2 border-[#ec0075] text-[#ec0075] font-extrabold text-sm py-3 rounded-full flex items-center justify-center gap-2"
            >
              {uploadingPhoto ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
              <span>{uploadingPhoto ? 'Uploading...' : '+ Add Photos'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (uploadedPhotos.length === 0) setShowDullModal(true);
                else setStep(9);
              }}
              className="w-full bg-sweet-btn text-white font-bold text-sm py-3.5 rounded-full shadow-lg shadow-pink-500/30"
            >
              Continue to ID Verification →
            </button>
          </div>
        </div>

        {showDullModal && (
          <div className="fixed inset-0 z-50 bg-[#0c1f57]/50 backdrop-blur-xs flex items-end sm:items-center justify-center">
            <div className="w-full max-w-[420px] bg-white rounded-t-[32px] sm:rounded-[32px] p-6 text-center space-y-4 shadow-2xl">
              <div className="grid grid-cols-2 gap-3 items-center">
                <div className="bg-slate-100 rounded-2xl p-3 border border-slate-200">
                  <p className="text-[10px] font-bold text-slate-500 mb-1.5">Without photo</p>
                  <div className="h-24 rounded-xl bg-slate-200 flex items-center justify-center text-slate-400">
                    <Upload className="w-7 h-7" />
                  </div>
                </div>
                <div className="bg-pink-50 rounded-2xl p-3 border border-pink-200">
                  <p className="text-[10px] font-bold text-[#ec0075] mb-1.5">Gets more attention</p>
                  <img src={PHOTOS.rohit} alt="With photo" className="h-24 w-full rounded-xl object-cover" />
                </div>
              </div>
              <h3 className="text-lg font-extrabold text-[#0c1f57]">Your profile looks dull without a photo</h3>
              <p className="text-xs text-[#0c1f57]/70">
                Members are more likely to respond when they can see your photos.
              </p>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="w-full bg-sweet-btn text-white font-bold text-sm py-3 rounded-full shadow-lg"
              >
                Add Photos Now
              </button>
              <button
                type="button"
                onClick={() => { setShowDullModal(false); setStep(9); }}
                className="w-full text-xs font-extrabold text-[#ec0075] py-1"
              >
                I&apos;ll add later &gt;
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // STEP 9: Upload Your ID Proof (Optional Private Age Verification)
  if (step === 9) {
    return (
      <div className="flex flex-col min-h-[100dvh] sm:min-h-[780px] bg-sweet-canvas">
        <div className="bg-sweet-header px-4 py-4 flex items-center justify-between text-white shadow-md">
          <button type="button" onClick={() => setStep(8)} className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h1 className="text-base font-extrabold">Upload Your ID Proof</h1>
          <span className="text-[11px] font-extrabold bg-white/20 px-2.5 py-0.5 rounded-full">Step 9/9</span>
        </div>

        <div className="flex-1 px-5 py-6 flex flex-col justify-between space-y-5 overflow-y-auto">
          <div className="bg-white rounded-3xl p-5 border border-pink-100 shadow-sm space-y-3.5">
            <h2 className="text-base font-extrabold text-[#0c1f57]">Upload Your ID Proof</h2>
            <p className="text-xs text-[#0c1f57]/75 leading-relaxed">
              Submit any ONE valid ID document for age verification and a Verified badge. Stored privately for admin review only and never displayed publicly.
            </p>
            <div className="space-y-2.5 text-xs">
              <div>
                <label className="font-bold text-[#0c1f57]/75">Select ID Proof Type</label>
                <select
                  value={idDocType}
                  onChange={(e) => setIdDocType(e.target.value)}
                  className="mt-1 w-full bg-slate-50 border border-pink-200 rounded-2xl px-4 py-2.5 font-bold text-[#0c1f57]"
                >
                  <option>Aadhaar Card</option>
                  <option>PAN Card</option>
                  <option>Driving Licence</option>
                  <option>Passport</option>
                  <option>Voter ID</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-[#0c1f57]/75">Last 4 Digits (Optional)</label>
                <input
                  maxLength={4}
                  value={idLast4}
                  onChange={(e) => setIdLast4(e.target.value.replace(/[^a-zA-Z0-9]/g, '').slice(0, 4))}
                  placeholder="e.g. 1234"
                  className="mt-1 w-full bg-slate-50 border border-pink-200 rounded-2xl px-4 py-2.5 font-semibold text-[#0c1f57]"
                />
              </div>
              <label className="block border-2 border-dashed border-pink-300 bg-pink-50/40 rounded-2xl p-4 text-center cursor-pointer">
                <Upload className="w-6 h-6 text-[#ec0075] mx-auto mb-1" />
                <span className="text-xs font-extrabold text-[#ec0075]">
                  {idFile ? idFile.name : 'Tap to Upload ID Document (JPG, PNG, PDF • max 5 MB)'}
                </span>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0] || null;
                    setIdFile(f);
                    setIdPreview(f && f.type.startsWith('image/') ? URL.createObjectURL(f) : null);
                  }}
                />
              </label>
              {idPreview && (
                <div className="relative rounded-2xl overflow-hidden border border-slate-200">
                  <img src={idPreview} alt="ID Preview" className="w-full max-h-44 object-contain bg-slate-50" />
                  <button
                    type="button"
                    onClick={() => { setIdFile(null); setIdPreview(null); }}
                    className="absolute top-2 right-2 px-2.5 py-1 rounded-full bg-rose-600 text-white text-[10px] font-bold"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              disabled={saving || uploadingId}
              onClick={handleFinishAll}
              className="w-full bg-sweet-btn text-white font-bold text-sm py-3.5 rounded-full shadow-lg shadow-pink-500/30 flex items-center justify-center gap-2"
            >
              {saving || uploadingId ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
              <span>{saving || uploadingId ? 'Completing Registration...' : 'Submit & Complete Registration'}</span>
            </button>
            <button
              type="button"
              onClick={() => setStep(8)}
              className="w-full text-xs font-bold text-[#0c1f57]/70 py-1"
            >
              ← Back to Photos
            </button>
          </div>
        </div>
      </div>
    );
  }

  // STEPS 1-5: Guided Registration (image copy 57 - 62)
  const pct = progressMap[step] || 20;
  const activeReligionObj = religions.find((r) => r.name === onboarding.religion);
  const religionNames = religions.length > 0 ? religions.map((r) => r.name) : RELIGIONS;
  const casteOptions =
    activeReligionObj?.castes?.map((c) => c.name) ||
    CASTES_BY_RELIGION[onboarding.religion] ||
    ['General', 'Caste No Bar'];
  const cityOptions = CITIES_BY_STATE[onboarding.state] || ['Hyderabad', 'Guntur', 'Bengaluru', 'Chennai', 'Mumbai'];

  return (
    <div className="flex flex-col min-h-[100dvh] sm:min-h-[780px] bg-sweet-canvas">
      <div className="bg-sweet-header px-4 py-4 flex items-center justify-between text-white shadow-md">
        <button
          type="button"
          onClick={() => (step > 1 ? setStep(step - 1) : navigate('auth'))}
          className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h1 className="text-base font-extrabold">{stepTitleMap[step]}</h1>
        <div className="w-8" />
      </div>

      {/* Progress Bar */}
      <div className="px-5 pt-3 pb-1 flex items-center gap-3">
        <div className="flex-1 h-2 bg-pink-100 rounded-full overflow-hidden">
          <div className="h-full bg-sweet-btn rounded-full transition-all duration-300" style={{ width: `${pct}%` }} />
        </div>
        <span className="text-xs font-extrabold text-[#ec0075]">{pct}%</span>
      </div>

      <div className="flex-1 px-5 py-4 flex flex-col justify-between space-y-5">
        <div className="space-y-4">
          {/* STEP 1: Personal Details (1/5) */}
          {step === 1 && (
            <>
              <div>
                <h2 className="text-sm font-extrabold text-[#0c1f57] mb-2.5">Gender</h2>
                <div className="flex gap-3">
                  {(['Male', 'Female'] as const).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => updateOnboarding({ gender: g })}
                      className={`px-5 py-2.5 rounded-full text-xs font-extrabold border flex items-center gap-2 transition ${
                        onboarding.gender === g
                          ? 'bg-sweet-btn text-white border-transparent shadow-md'
                          : 'bg-white text-[#0c1f57] border-pink-200'
                      }`}
                    >
                      <span className={`w-4 h-4 rounded-full border flex items-center justify-center ${onboarding.gender === g ? 'bg-white text-[#ec0075] border-white' : 'border-slate-300'}`}>
                        {onboarding.gender === g && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                      </span>
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-sm font-extrabold text-[#0c1f57] mb-2.5">Date of birth</h2>
                <div className="grid grid-cols-3 gap-2">
                  <select value={dobDay} onChange={(e) => setDobDay(e.target.value)} className="bg-white border border-pink-200 rounded-2xl px-3 py-3 text-xs font-bold text-[#0c1f57]">
                    {Array.from({ length: 31 }, (_, i) => String(i + 1)).map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                  <select value={dobMonth} onChange={(e) => setDobMonth(e.target.value)} className="bg-white border border-pink-200 rounded-2xl px-3 py-3 text-xs font-bold text-[#0c1f57]">
                    {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                  <select value={dobYear} onChange={(e) => setDobYear(e.target.value)} className="bg-white border border-pink-200 rounded-2xl px-3 py-3 text-xs font-bold text-[#0c1f57]">
                    {Array.from({ length: 35 }, (_, i) => String(2006 - i)).map((y) => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          )}

          {/* STEP 2: Religious Details (2/5) */}
          {step === 2 && (
            <div className="space-y-3.5">
              <div>
                <label className="text-xs font-extrabold text-[#0c1f57]/75">Religion</label>
                <select
                  value={onboarding.religion}
                  onChange={(e) => {
                    const nextRel = e.target.value;
                    const nextRelObj = religions.find((r) => r.name === nextRel);
                    const nextCastes = nextRelObj?.castes?.map((c) => c.name) || CASTES_BY_RELIGION[nextRel] || ['Caste No Bar'];
                    updateOnboarding({ religion: nextRel, caste: nextCastes[0] || '' });
                  }}
                  className="mt-1 w-full bg-white border border-pink-200 rounded-2xl px-4 py-3 text-sm font-bold text-[#0c1f57]"
                >
                  {religionNames.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-extrabold text-[#0c1f57]/75">Caste</label>
                <select
                  value={onboarding.caste}
                  onChange={(e) => updateOnboarding({ caste: e.target.value })}
                  className="mt-1 w-full bg-white border border-pink-200 rounded-2xl px-4 py-3 text-sm font-bold text-[#0c1f57]"
                >
                  {casteOptions.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <input
                value={onboarding.subCaste}
                onChange={(e) => updateOnboarding({ subCaste: e.target.value })}
                placeholder="Enter subcaste (Optional)"
                className="w-full bg-white border border-pink-200 rounded-2xl px-4 py-3 text-sm font-semibold text-[#0c1f57] focus:outline-none focus:border-[#ec0075]"
              />
              <label className="flex items-center gap-2.5 text-xs font-bold text-[#0c1f57] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={anyCaste}
                  onChange={(e) => {
                    setAnyCaste(e.target.checked);
                    updateOnboarding({ willingAnyCaste: e.target.checked });
                  }}
                  className="w-4 h-4 accent-[#ec0075]"
                />
                Willing to marry from any caste
              </label>
            </div>
          )}

          {/* STEP 3: Location Details (3/5) */}
          {step === 3 && (
            <div className="space-y-3.5">
              <div>
                <label className="text-xs font-extrabold text-[#0c1f57]/75">Your residing country</label>
                <select
                  value={onboarding.country}
                  onChange={(e) => updateOnboarding({ country: e.target.value })}
                  className="mt-1 w-full bg-white border border-pink-200 rounded-2xl px-4 py-3 text-sm font-bold text-[#0c1f57]"
                >
                  {['India', 'United States', 'United Kingdom', 'UAE', 'Canada', 'Australia', 'Singapore'].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-extrabold text-[#0c1f57]/75">Your residing state</label>
                <select
                  value={onboarding.state}
                  onChange={(e) => updateOnboarding({ state: e.target.value })}
                  className="mt-1 w-full bg-white border border-pink-200 rounded-2xl px-4 py-3 text-sm font-bold text-[#0c1f57]"
                >
                  {STATES_INDIA.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-extrabold text-[#0c1f57]/75">Your residing city</label>
                <select
                  value={onboarding.city}
                  onChange={(e) => updateOnboarding({ city: e.target.value })}
                  className="mt-1 w-full bg-white border border-pink-200 rounded-2xl px-4 py-3 text-sm font-bold text-[#0c1f57]"
                >
                  {cityOptions.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* STEP 4: Professional Details (4/5) */}
          {step === 4 && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-extrabold text-[#0c1f57]/75">Education Qualification</label>
                  <select
                    value={
                      ['10th', 'Intermediate', 'Diploma', 'ITI', 'B.A.', 'B.Com', 'B.Sc.', 'B.Tech', 'B.E.', 'BBA', 'BCA', 'MBA', 'MCA', 'M.Tech', 'M.Sc.', 'M.Com', 'MBBS', 'PhD', 'Others'].includes(onboarding.qualification)
                        ? onboarding.qualification
                        : 'Others'
                    }
                    onChange={(e) => {
                      if (e.target.value === 'Others') {
                        updateOnboarding({ qualification: customQualification || 'Others' });
                      } else {
                        updateOnboarding({ qualification: e.target.value });
                      }
                    }}
                    className="w-full bg-white border border-pink-200 rounded-2xl px-4 py-3 text-sm font-bold text-[#0c1f57]"
                  >
                    {['10th', 'Intermediate', 'Diploma', 'ITI', 'B.A.', 'B.Com', 'B.Sc.', 'B.Tech', 'B.E.', 'BBA', 'BCA', 'MBA', 'MCA', 'M.Tech', 'M.Sc.', 'M.Com', 'MBBS', 'PhD', 'Others'].map((q) => (
                      <option key={q} value={q}>{q}</option>
                    ))}
                  </select>
                  {(onboarding.qualification === 'Others' || !['10th', 'Intermediate', 'Diploma', 'ITI', 'B.A.', 'B.Com', 'B.Sc.', 'B.Tech', 'B.E.', 'BBA', 'BCA', 'MBA', 'MCA', 'M.Tech', 'M.Sc.', 'M.Com', 'MBBS', 'PhD'].includes(onboarding.qualification)) && (
                    <input
                      value={customQualification}
                      onChange={(e) => {
                        setCustomQualification(e.target.value);
                        updateOnboarding({ qualification: e.target.value || 'Others' });
                      }}
                      placeholder="Enter your custom qualification"
                      className="w-full bg-white border border-pink-200 rounded-2xl px-4 py-2.5 text-xs font-semibold text-[#0c1f57]"
                    />
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-extrabold text-[#0c1f57]/75">College / University</label>
                  <input
                    value={onboarding.college}
                    onChange={(e) => updateOnboarding({ college: e.target.value })}
                    placeholder="Enter college or university name"
                    className="w-full bg-white border border-pink-200 rounded-2xl px-4 py-3 text-sm font-semibold text-[#0c1f57]"
                  />
                </div>
              </div>

              <select
                value={employmentType}
                onChange={(e) => setEmploymentType(e.target.value)}
                className="w-full bg-white border border-pink-200 rounded-2xl px-4 py-3 text-sm font-bold text-[#0c1f57]"
              >
                {['Private Sector', 'Government / PSU', 'Business / Self Employed', 'Doctor / Medical', 'Student / Not Working'].map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>

              <div className="space-y-1.5">
                <label className="text-[11px] font-extrabold text-[#0c1f57]/75">Profession</label>
                <select
                  value={
                    ['Software Developer', 'Government Employee', 'Private Employee', 'Business', 'Doctor', 'Engineer', 'Teacher', 'Farmer', 'Carpenter', 'Plumber', 'Electrician', 'Driver', 'Technician', 'Self-Employed', 'Homemaker', 'Student', 'Other'].includes(onboarding.occupation)
                      ? onboarding.occupation
                      : 'Other'
                  }
                  onChange={(e) => {
                    if (e.target.value === 'Other') {
                      updateOnboarding({ occupation: customProfession || 'Other' });
                    } else {
                      updateOnboarding({ occupation: e.target.value });
                    }
                  }}
                  className="w-full bg-white border border-pink-200 rounded-2xl px-4 py-3 text-sm font-bold text-[#0c1f57]"
                >
                  {['Software Developer', 'Government Employee', 'Private Employee', 'Business', 'Doctor', 'Engineer', 'Teacher', 'Farmer', 'Carpenter', 'Plumber', 'Electrician', 'Driver', 'Technician', 'Self-Employed', 'Homemaker', 'Student', 'Other'].map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
                {(onboarding.occupation === 'Other' || !['Software Developer', 'Government Employee', 'Private Employee', 'Business', 'Doctor', 'Engineer', 'Teacher', 'Farmer', 'Carpenter', 'Plumber', 'Electrician', 'Driver', 'Technician', 'Self-Employed', 'Homemaker', 'Student'].includes(onboarding.occupation)) && (
                  <input
                    value={customProfession}
                    onChange={(e) => {
                      setCustomProfession(e.target.value);
                      updateOnboarding({ occupation: e.target.value || 'Other' });
                    }}
                    placeholder="Enter your profession"
                    className="w-full bg-white border border-pink-200 rounded-2xl px-4 py-2.5 text-xs font-semibold text-[#0c1f57]"
                  />
                )}
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] font-extrabold text-[#0c1f57]/75">Organization / Company</label>
                <input
                  value={onboarding.company}
                  onChange={(e) => updateOnboarding({ company: e.target.value })}
                  placeholder="Enter organization or company name"
                  className="w-full bg-white border border-pink-200 rounded-2xl px-4 py-3 text-sm font-semibold text-[#0c1f57]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={incomeCurrency}
                  onChange={(e) => setIncomeCurrency(e.target.value)}
                  className="bg-white border border-pink-200 rounded-2xl px-3 py-3 text-xs font-bold text-[#0c1f57]"
                >
                  {['INR - India', 'USD - USA', 'AED - UAE', 'GBP - UK'].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <select
                  value={onboarding.annualIncome}
                  onChange={(e) => updateOnboarding({ annualIncome: e.target.value })}
                  className="bg-white border border-pink-200 rounded-2xl px-3 py-3 text-xs font-bold text-[#0c1f57]"
                >
                  {['₹3 - 5 LPA', '₹5 - 10 LPA', '₹10 - 20 LPA', '₹20 - 35 LPA', '₹35 - 50 LPA', '₹50+ LPA'].map((i) => (
                    <option key={i} value={i}>{i}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* STEP 5: Additional Details (5/5) */}
          {step === 5 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-extrabold text-[#0c1f57]/75">Marital Status</label>
                  <select
                    value={onboarding.maritalStatus}
                    onChange={(e) => updateOnboarding({ maritalStatus: e.target.value })}
                    className="mt-1 w-full bg-white border border-pink-200 rounded-2xl px-4 py-3 text-sm font-bold text-[#0c1f57]"
                  >
                    {['Never Married', 'Divorced', 'Widowed', 'Awaiting Divorce', 'Separated'].map((ms) => (
                      <option key={ms} value={ms}>{ms}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-extrabold text-[#0c1f57]/75">Family Children Status</label>
                  <select
                    value={familyChildrenStatus}
                    onChange={(e) => setFamilyChildrenStatus(e.target.value)}
                    className="mt-1 w-full bg-white border border-pink-200 rounded-2xl px-4 py-3 text-sm font-bold text-[#0c1f57]"
                  >
                    {['No Children', 'Single Mother', 'Single Father', 'Children Living With Me', 'Children Living Separately', 'Prefer Not to Disclose'].map((fc) => (
                      <option key={fc} value={fc}>{fc}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-extrabold text-[#0c1f57]/75">Disability Information (Optional)</label>
                  <label className="flex items-center gap-1.5 text-[11px] font-bold text-[#0c1f57]">
                    <input
                      type="checkbox"
                      checked={disabilityVisible}
                      onChange={(e) => setDisabilityVisible(e.target.checked)}
                      className="accent-[#ec0075]"
                    />
                    Visible on profile
                  </label>
                </div>
                <select
                  value={disability}
                  onChange={(e) => setDisability(e.target.value)}
                  className="mt-1 w-full bg-white border border-pink-200 rounded-2xl px-4 py-3 text-sm font-bold text-[#0c1f57]"
                >
                  {['No disability', 'Physical disability', 'Visual impairment', 'Hearing impairment', 'Other', 'Prefer not to disclose'].map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                {disability !== 'No disability' && disability !== 'Prefer not to disclose' && (
                  <input
                    value={disabilityDetails}
                    onChange={(e) => setDisabilityDetails(e.target.value)}
                    placeholder="Optional additional information"
                    className="mt-2 w-full bg-white border border-pink-200 rounded-2xl px-4 py-2.5 text-xs font-semibold text-[#0c1f57]"
                  />
                )}
              </div>

              {/* Dedicated Family Details Section (immediately after Profession & Salary) */}
              <div className="bg-white/90 rounded-2xl p-3.5 border border-pink-200 space-y-2.5">
                <h2 className="text-sm font-extrabold text-[#0c1f57]">Family Details</h2>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['Nuclear', 'Joint', 'Extended'] as const).map((ft) => (
                    <button
                      key={ft}
                      type="button"
                      onClick={() => setFamilyStructure(ft)}
                      className={`py-2 rounded-xl text-xs font-extrabold border transition ${
                        familyStructure === ft ? 'bg-sweet-btn text-white border-transparent' : 'bg-white text-[#0c1f57] border-pink-200'
                      }`}
                    >
                      {ft}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <input
                    value={fatherOccupation}
                    onChange={(e) => setFatherOccupation(e.target.value)}
                    placeholder="Father's occupation"
                    className="w-full bg-white border border-pink-200 rounded-xl px-3 py-2 text-xs font-semibold text-[#0c1f57]"
                  />
                  <input
                    value={motherOccupation}
                    onChange={(e) => setMotherOccupation(e.target.value)}
                    placeholder="Mother's occupation"
                    className="w-full bg-white border border-pink-200 rounded-xl px-3 py-2 text-xs font-semibold text-[#0c1f57]"
                  />
                </div>
                <input
                  value={siblingsInfo}
                  onChange={(e) => setSiblingsInfo(e.target.value)}
                  placeholder="Brothers & sisters (e.g. 1 Elder Brother, 1 Younger Sister)"
                  className="w-full bg-white border border-pink-200 rounded-xl px-3 py-2 text-xs font-semibold text-[#0c1f57]"
                />
                <input
                  value={familyNotes}
                  onChange={(e) => setFamilyNotes(e.target.value)}
                  placeholder="Additional family information (optional)"
                  className="w-full bg-white border border-pink-200 rounded-xl px-3 py-2 text-xs font-semibold text-[#0c1f57]"
                />
              </div>

              <div>
                <h2 className="text-sm font-extrabold text-[#0c1f57] mb-2">Select family status</h2>
                <div className="flex flex-wrap gap-2">
                  {['Middle class', 'Upper middle class', 'Rich / Affluent (Elite)'].map((fs) => (
                    <button
                      key={fs}
                      type="button"
                      onClick={() => updateOnboarding({ familyType: fs })}
                      className={`px-3.5 py-2 rounded-full text-xs font-extrabold border transition ${
                        onboarding.familyType === fs
                          ? 'bg-sweet-btn text-white border-transparent shadow-sm'
                          : 'bg-white text-[#0c1f57] border-pink-200'
                      }`}
                    >
                      {fs}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-extrabold text-[#0c1f57]/75">Family wealth / Net worth</label>
                <select
                  value={familyWealth}
                  onChange={(e) => setFamilyWealth(e.target.value)}
                  className="mt-1 w-full bg-white border border-pink-200 rounded-2xl px-4 py-3 text-sm font-bold text-[#0c1f57]"
                >
                  <option value="">Select family wealth / net worth</option>
                  <option value="₹25L - ₹1Cr">₹25L - ₹1Cr</option>
                  <option value="₹1Cr - ₹5Cr">₹1Cr - ₹5Cr</option>
                  <option value="₹5Cr+">₹5Cr+</option>
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-extrabold text-[#0c1f57]">A few words about myself</label>
                  <button type="button" onClick={generateBio} className="text-[11px] font-extrabold text-[#ec0075] hover:underline">
                    Help me write this
                  </button>
                </div>
                <textarea
                  rows={4}
                  value={onboarding.aboutMe}
                  onChange={(e) => updateOnboarding({ aboutMe: e.target.value })}
                  placeholder="Write a brief introduction (minimum 50 characters)..."
                  className="w-full bg-white border border-pink-200 rounded-2xl p-3.5 text-xs font-semibold text-[#0c1f57] focus:outline-none focus:border-[#ec0075]"
                />
              </div>
            </div>
          )}
        </div>

        {/* Matches Waiting Strip + Next CTA */}
        <div className="space-y-3">
          {step >= 3 && (
            <div className="bg-white/90 rounded-2xl p-3 border border-pink-100 shadow-xs">
              <p className="text-xs font-extrabold text-[#0c1f57]">
                <Heart className="w-3.5 h-3.5 text-[#ec0075] inline mr-1 fill-[#ec0075]" />
                {profiles.length * 400}+ Matches Waiting for You
              </p>
              <div className="flex gap-2 overflow-x-auto no-scrollbar mt-2">
                {profiles.slice(0, 5).map((p) => (
                  <div key={p.id} className="flex items-center gap-2 bg-pink-50/70 rounded-xl px-2.5 py-1.5 shrink-0 border border-pink-100">
                    <img src={p.photos[0]} alt={p.name} className="w-7 h-7 rounded-full object-cover" />
                    <div className="text-[10px]">
                      <div className="font-extrabold text-[#0c1f57]">{p.age} yrs • {p.height.split('(')[0]}</div>
                      <div className="text-[#0c1f57]/70 truncate max-w-[95px]">{p.city}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            disabled={saving}
            onClick={handleNext}
            className="w-full bg-sweet-btn text-white font-bold text-sm py-3.5 rounded-full shadow-lg shadow-pink-500/30 flex items-center justify-center gap-2"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>Next</span>
          </button>
          <p className="text-center text-[11px] font-semibold text-[#0c1f57]/70">
            Need help? Call <a href={`tel:${platformSettings.contact_number.replace(/\s+/g, '')}`} className="text-[#ec0075] font-bold underline">{platformSettings.contact_number}</a>
          </p>
        </div>
      </div>
    </div>
  );
};
