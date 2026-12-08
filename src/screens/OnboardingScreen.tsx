import React, { useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Globe,
  GraduationCap,
  Heart,
  Home,
  MapPin,
  Ruler,
  ShieldCheck,
  Sparkles,
  Upload,
  User,
  Users,
} from 'lucide-react';
import { BrandHeader } from '../components/BrandHeader';
import { useApp } from '../context/AppContext';

export const OnboardingScreen: React.FC = () => {
  const { onboarding, updateOnboarding, loginUser, showToast } = useApp();
  const [step, setStep] = useState(1);
  const totalSteps = 5;

  const nextStep = () => {
    if (step < totalSteps) {
      setStep(step + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      showToast('Profile created! Welcome to Sweet Souls Matrimony');
      loginUser(onboarding.fullName);
    }
  };

  const prevStep = () => {
    if (step > 1) setStep(step - 1);
  };

  const stepTitles = [
    { title: 'Basic Details', subtitle: 'Tell us about yourself' },
    { title: 'Education & Career', subtitle: 'Your academic & work background' },
    { title: 'Family Details', subtitle: 'Share about your family' },
    { title: 'Lifestyle & Location', subtitle: 'Habits, interests & current city' },
    { title: 'Partner Preferences & Photos', subtitle: 'Who you are looking for & verification' },
  ];

  return (
    <div className="flex flex-col min-h-[100dvh] sm:min-h-[780px] bg-sweet-canvas">
      <BrandHeader leftAction="back" />

      <div className="flex-1 px-5 pb-8 pt-1 flex flex-col justify-between">
        <div>
          {/* Title & Step Progress */}
          <h1 className="text-[22px] font-extrabold text-center text-[#0c1f57]">
            Create Your Profile
          </h1>
          <div className="flex items-center justify-end mt-1 mb-1.5">
            <span className="text-xs font-bold text-[#0c1f57]/70">
              Step {step} of {totalSteps}
            </span>
          </div>
          <div className="grid grid-cols-5 gap-2 mb-5">
            {[1, 2, 3, 4, 5].map((idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setStep(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx <= step ? 'bg-sweet-btn shadow-sm' : 'bg-[#dcd9ec]'
                }`}
              />
            ))}
          </div>

          {/* Section Heading */}
          <div className="mb-4">
            <h2 className="text-[20px] font-extrabold text-[#0c1f57]">
              {stepTitles[step - 1].title}
            </h2>
            <p className="text-sm text-[#0c1f57]/70 font-medium">
              {stepTitles[step - 1].subtitle}
            </p>
          </div>

          {/* STEP 1: Basic Details (exact layout of image copy 3.png) */}
          {step === 1 && (
            <div className="space-y-3">
              {/* For Myself / For My Relative Toggle */}
              <div className="grid grid-cols-2 gap-3 mb-2">
                <button
                  type="button"
                  onClick={() => updateOnboarding({ profileFor: 'For Myself' })}
                  className={`flex items-center justify-center gap-2 py-3 px-3 rounded-2xl font-bold text-sm transition ${
                    onboarding.profileFor === 'For Myself'
                      ? 'bg-sweet-btn text-white shadow-md shadow-pink-500/25'
                      : 'bg-white text-[#0c1f57] border border-pink-100 shadow-sm'
                  }`}
                >
                  <User className="w-4 h-4" />
                  <span>For Myself</span>
                </button>
                <button
                  type="button"
                  onClick={() => updateOnboarding({ profileFor: 'For My Relative' })}
                  className={`flex items-center justify-center gap-2 py-3 px-3 rounded-2xl font-bold text-sm transition ${
                    onboarding.profileFor === 'For My Relative'
                      ? 'bg-sweet-btn text-white shadow-md shadow-pink-500/25'
                      : 'bg-white text-[#0c1f57] border border-pink-100 shadow-sm'
                  }`}
                >
                  <Users className="w-4 h-4" />
                  <span>For My Relative</span>
                </button>
              </div>

              {onboarding.profileFor === 'For My Relative' && (
                <FieldCard icon={<Heart className="w-5 h-5 text-[#ec0075]" />} label="Creating Profile For" required>
                  <select
                    value={onboarding.relativeRelation || 'Son'}
                    onChange={(e) => updateOnboarding({ relativeRelation: e.target.value })}
                    className="w-full bg-transparent font-bold text-sm text-[#0c1f57] focus:outline-none"
                  >
                    <option>Son</option>
                    <option>Daughter</option>
                    <option>Brother</option>
                    <option>Sister</option>
                    <option>Relative / Friend</option>
                  </select>
                </FieldCard>
              )}

              <FieldCard icon={<User className="w-5 h-5 text-[#0c1f57]" />} label="Full Name" required>
                <input
                  type="text"
                  value={onboarding.fullName}
                  onChange={(e) => updateOnboarding({ fullName: e.target.value })}
                  className="w-full bg-transparent font-bold text-[15px] text-[#0c1f57] focus:outline-none"
                />
              </FieldCard>

              <FieldCard
                icon={<Calendar className="w-5 h-5 text-[#0c1f57]" />}
                label="Date of Birth"
                required
                rightIcon={<Calendar className="w-5 h-5 text-[#0c1f57]/70" />}
              >
                <input
                  type="text"
                  value={onboarding.dob}
                  onChange={(e) => updateOnboarding({ dob: e.target.value })}
                  className="w-full bg-transparent font-bold text-[15px] text-[#0c1f57] focus:outline-none"
                />
              </FieldCard>

              <FieldCard
                icon={<Ruler className="w-5 h-5 text-[#0c1f57]" />}
                label="Height"
                required
                rightIcon={<ChevronDown className="w-5 h-5 text-[#0c1f57]/70" />}
              >
                <select
                  value={onboarding.height}
                  onChange={(e) => updateOnboarding({ height: e.target.value })}
                  className="w-full bg-transparent font-bold text-[15px] text-[#0c1f57] appearance-none focus:outline-none"
                >
                  <option>5 ft 11 in (180 cm)</option>
                  <option>5 ft 10 in (178 cm)</option>
                  <option>5 ft 8 in (173 cm)</option>
                  <option>5 ft 6 in (168 cm)</option>
                  <option>5 ft 4 in (163 cm)</option>
                  <option>5 ft 2 in (157 cm)</option>
                </select>
              </FieldCard>

              <FieldCard
                icon={<Globe className="w-5 h-5 text-[#0c1f57]" />}
                label="Mother Tongue"
                required
                rightIcon={<ChevronDown className="w-5 h-5 text-[#0c1f57]/70" />}
              >
                <select
                  value={onboarding.motherTongue}
                  onChange={(e) => updateOnboarding({ motherTongue: e.target.value })}
                  className="w-full bg-transparent font-bold text-[15px] text-[#0c1f57] appearance-none focus:outline-none"
                >
                  <option>Tamil</option>
                  <option>Telugu</option>
                  <option>Kannada</option>
                  <option>Malayalam</option>
                  <option>Hindi</option>
                  <option>Marathi</option>
                </select>
              </FieldCard>

              <FieldCard
                icon={<span className="text-lg font-bold text-[#0c1f57]">ॐ</span>}
                label="Religion"
                required
                rightIcon={<ChevronDown className="w-5 h-5 text-[#0c1f57]/70" />}
              >
                <select
                  value={onboarding.religion}
                  onChange={(e) => updateOnboarding({ religion: e.target.value })}
                  className="w-full bg-transparent font-bold text-[15px] text-[#0c1f57] appearance-none focus:outline-none"
                >
                  <option>Hindu</option>
                  <option>Christian</option>
                  <option>Muslim</option>
                  <option>Jain</option>
                  <option>Sikh</option>
                </select>
              </FieldCard>

              <FieldCard
                icon={<Users className="w-5 h-5 text-[#0c1f57]" />}
                label="Community / Caste"
                required
                rightIcon={<ChevronDown className="w-5 h-5 text-[#0c1f57]/70" />}
              >
                <select
                  value={onboarding.caste}
                  onChange={(e) => updateOnboarding({ caste: e.target.value })}
                  className="w-full bg-transparent font-bold text-[15px] text-[#0c1f57] appearance-none focus:outline-none"
                >
                  <option>Iyer</option>
                  <option>Iyengar</option>
                  <option>Mudaliar</option>
                  <option>Reddy</option>
                  <option>Naidu</option>
                  <option>Pillai</option>
                  <option>No Caste Bar</option>
                </select>
              </FieldCard>
            </div>
          )}

          {/* STEP 2: Education & Career */}
          {step === 2 && (
            <div className="space-y-3">
              <FieldCard icon={<GraduationCap className="w-5 h-5 text-[#0a4bb5]" />} label="Highest Qualification" required>
                <input
                  type="text"
                  value={onboarding.qualification}
                  onChange={(e) => updateOnboarding({ qualification: e.target.value })}
                  className="w-full bg-transparent font-bold text-sm text-[#0c1f57] focus:outline-none"
                />
              </FieldCard>
              <FieldCard icon={<GraduationCap className="w-5 h-5 text-[#0c1f57]" />} label="College / University">
                <input
                  type="text"
                  value={onboarding.college}
                  onChange={(e) => updateOnboarding({ college: e.target.value })}
                  className="w-full bg-transparent font-bold text-sm text-[#0c1f57] focus:outline-none"
                />
              </FieldCard>
              <FieldCard icon={<Briefcase className="w-5 h-5 text-[#ec0075]" />} label="Occupation" required>
                <input
                  type="text"
                  value={onboarding.occupation}
                  onChange={(e) => updateOnboarding({ occupation: e.target.value })}
                  className="w-full bg-transparent font-bold text-sm text-[#0c1f57] focus:outline-none"
                />
              </FieldCard>
              <FieldCard icon={<Briefcase className="w-5 h-5 text-[#0c1f57]" />} label="Employer / Company">
                <input
                  type="text"
                  value={onboarding.employer}
                  onChange={(e) => updateOnboarding({ employer: e.target.value })}
                  className="w-full bg-transparent font-bold text-sm text-[#0c1f57] focus:outline-none"
                />
              </FieldCard>
              <FieldCard icon={<Sparkles className="w-5 h-5 text-[#0c1f57]" />} label="Annual Income Range" required>
                <select
                  value={onboarding.annualIncome}
                  onChange={(e) => updateOnboarding({ annualIncome: e.target.value })}
                  className="w-full bg-transparent font-bold text-sm text-[#0c1f57] focus:outline-none"
                >
                  <option>₹5 - 10 LPA</option>
                  <option>₹10 - 15 LPA</option>
                  <option>₹15 - 18 LPA</option>
                  <option>₹18 - 22 LPA</option>
                  <option>₹25+ LPA</option>
                </select>
              </FieldCard>
              <FieldCard icon={<MapPin className="w-5 h-5 text-[#0c1f57]" />} label="Work Location" required>
                <input
                  type="text"
                  value={onboarding.workLocation}
                  onChange={(e) => updateOnboarding({ workLocation: e.target.value })}
                  className="w-full bg-transparent font-bold text-sm text-[#0c1f57] focus:outline-none"
                />
              </FieldCard>
            </div>
          )}

          {/* STEP 3: Family Details */}
          {step === 3 && (
            <div className="space-y-3">
              <FieldCard icon={<User className="w-5 h-5 text-[#0a4bb5]" />} label="Father's Occupation" required>
                <input
                  type="text"
                  value={onboarding.fatherOccupation}
                  onChange={(e) => updateOnboarding({ fatherOccupation: e.target.value })}
                  className="w-full bg-transparent font-bold text-sm text-[#0c1f57] focus:outline-none"
                />
              </FieldCard>
              <FieldCard icon={<User className="w-5 h-5 text-[#ec0075]" />} label="Mother's Occupation" required>
                <input
                  type="text"
                  value={onboarding.motherOccupation}
                  onChange={(e) => updateOnboarding({ motherOccupation: e.target.value })}
                  className="w-full bg-transparent font-bold text-sm text-[#0c1f57] focus:outline-none"
                />
              </FieldCard>
              <FieldCard icon={<Users className="w-5 h-5 text-[#0c1f57]" />} label="Siblings">
                <input
                  type="text"
                  value={onboarding.siblings}
                  onChange={(e) => updateOnboarding({ siblings: e.target.value })}
                  className="w-full bg-transparent font-bold text-sm text-[#0c1f57] focus:outline-none"
                />
              </FieldCard>
              <FieldCard icon={<Home className="w-5 h-5 text-[#0c1f57]" />} label="Family Type">
                <select
                  value={onboarding.familyType}
                  onChange={(e) => updateOnboarding({ familyType: e.target.value })}
                  className="w-full bg-transparent font-bold text-sm text-[#0c1f57] focus:outline-none"
                >
                  <option>Nuclear</option>
                  <option>Joint</option>
                </select>
              </FieldCard>
              <FieldCard icon={<Sparkles className="w-5 h-5 text-[#0c1f57]" />} label="Family Status">
                <select
                  value={onboarding.familyStatus}
                  onChange={(e) => updateOnboarding({ familyStatus: e.target.value })}
                  className="w-full bg-transparent font-bold text-sm text-[#0c1f57] focus:outline-none"
                >
                  <option>Middle Class</option>
                  <option>Upper Middle Class</option>
                  <option>Rich / Affluent</option>
                </select>
              </FieldCard>
              <FieldCard icon={<MapPin className="w-5 h-5 text-[#0c1f57]" />} label="Native Place">
                <input
                  type="text"
                  value={onboarding.nativePlace}
                  onChange={(e) => updateOnboarding({ nativePlace: e.target.value })}
                  className="w-full bg-transparent font-bold text-sm text-[#0c1f57] focus:outline-none"
                />
              </FieldCard>
            </div>
          )}

          {/* STEP 4: Lifestyle & Location */}
          {step === 4 && (
            <div className="space-y-3">
              <FieldCard icon={<Sparkles className="w-5 h-5 text-[#ec0075]" />} label="Diet Preference" required>
                <select
                  value={onboarding.diet}
                  onChange={(e) => updateOnboarding({ diet: e.target.value })}
                  className="w-full bg-transparent font-bold text-sm text-[#0c1f57] focus:outline-none"
                >
                  <option>Vegetarian</option>
                  <option>Eggetarian</option>
                  <option>Non-Vegetarian</option>
                </select>
              </FieldCard>
              <div className="grid grid-cols-2 gap-3">
                <FieldCard icon={<CheckCircle2 className="w-4 h-4 text-[#0c1f57]" />} label="Smoking">
                  <select
                    value={onboarding.smoking}
                    onChange={(e) => updateOnboarding({ smoking: e.target.value })}
                    className="w-full bg-transparent font-bold text-xs text-[#0c1f57] focus:outline-none"
                  >
                    <option>Non-Smoker</option>
                    <option>Occasional</option>
                    <option>Yes</option>
                  </select>
                </FieldCard>
                <FieldCard icon={<CheckCircle2 className="w-4 h-4 text-[#0c1f57]" />} label="Drinking">
                  <select
                    value={onboarding.drinking}
                    onChange={(e) => updateOnboarding({ drinking: e.target.value })}
                    className="w-full bg-transparent font-bold text-xs text-[#0c1f57] focus:outline-none"
                  >
                    <option>Non-Drinker</option>
                    <option>Occasional</option>
                    <option>Yes</option>
                  </select>
                </FieldCard>
              </div>
              <FieldCard icon={<MapPin className="w-5 h-5 text-[#0a4bb5]" />} label="City & State" required>
                <input
                  type="text"
                  value={`${onboarding.city}, ${onboarding.state}`}
                  onChange={(e) => {
                    const [c, s] = e.target.value.split(',');
                    updateOnboarding({ city: (c || '').trim(), state: (s || onboarding.state).trim() });
                  }}
                  className="w-full bg-transparent font-bold text-sm text-[#0c1f57] focus:outline-none"
                />
              </FieldCard>
              <FieldCard icon={<Heart className="w-5 h-5 text-[#ec0075]" />} label="Hobbies & Interests">
                <input
                  type="text"
                  value={onboarding.hobbies}
                  onChange={(e) => updateOnboarding({ hobbies: e.target.value })}
                  className="w-full bg-transparent font-bold text-sm text-[#0c1f57] focus:outline-none"
                />
              </FieldCard>
              <div className="bg-white rounded-2xl p-3.5 shadow-sm border border-pink-100/80">
                <label className="block text-xs font-semibold text-[#0c1f57]/70 mb-1">
                  About Me *
                </label>
                <textarea
                  rows={3}
                  value={onboarding.aboutMe}
                  onChange={(e) => updateOnboarding({ aboutMe: e.target.value })}
                  className="w-full bg-transparent text-sm font-medium text-[#0c1f57] focus:outline-none resize-none"
                />
              </div>
            </div>
          )}

          {/* STEP 5: Partner Preferences & Photos */}
          {step === 5 && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <FieldCard icon={<Calendar className="w-4 h-4 text-[#ec0075]" />} label="Min Age">
                  <input
                    type="number"
                    value={onboarding.prefMinAge}
                    onChange={(e) => updateOnboarding({ prefMinAge: Number(e.target.value) })}
                    className="w-full bg-transparent font-bold text-sm text-[#0c1f57] focus:outline-none"
                  />
                </FieldCard>
                <FieldCard icon={<Calendar className="w-4 h-4 text-[#ec0075]" />} label="Max Age">
                  <input
                    type="number"
                    value={onboarding.prefMaxAge}
                    onChange={(e) => updateOnboarding({ prefMaxAge: Number(e.target.value) })}
                    className="w-full bg-transparent font-bold text-sm text-[#0c1f57] focus:outline-none"
                  />
                </FieldCard>
              </div>
              <FieldCard icon={<GraduationCap className="w-5 h-5 text-[#0a4bb5]" />} label="Preferred Education">
                <input
                  type="text"
                  value={onboarding.prefEducation}
                  onChange={(e) => updateOnboarding({ prefEducation: e.target.value })}
                  className="w-full bg-transparent font-bold text-sm text-[#0c1f57] focus:outline-none"
                />
              </FieldCard>
              <FieldCard icon={<MapPin className="w-5 h-5 text-[#0c1f57]" />} label="Preferred Location">
                <input
                  type="text"
                  value={onboarding.prefLocation}
                  onChange={(e) => updateOnboarding({ prefLocation: e.target.value })}
                  className="w-full bg-transparent font-bold text-sm text-[#0c1f57] focus:outline-none"
                />
              </FieldCard>

              <div className="bg-white rounded-2xl p-4 shadow-sm border border-pink-100 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Upload className="w-5 h-5 text-[#ec0075]" />
                    <div>
                      <p className="text-sm font-bold text-[#0c1f57]">Profile Photos & Horoscope</p>
                      <p className="text-xs text-[#0c1f57]/60">Upload up to 6 photos & optional Jathagam</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      updateOnboarding({ horoscopeUploaded: true });
                      showToast('Photo & Horoscope attached!');
                    }}
                    className="px-3 py-1.5 rounded-full bg-pink-50 text-[#ec0075] text-xs font-bold border border-pink-200"
                  >
                    Upload
                  </button>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-5 h-5 text-emerald-600" />
                    <div>
                      <p className="text-sm font-bold text-[#0c1f57]">ID / Photo Verification</p>
                      <p className="text-xs text-emerald-600 font-semibold">
                        {onboarding.idVerified ? 'Submitted for Blue-Tick Verification' : 'Pending'}
                      </p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={onboarding.idVerified}
                    onChange={(e) => updateOnboarding({ idVerified: e.target.checked })}
                    className="w-4 h-4 accent-[#ec0075]"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom CTA Buttons */}
        <div className="mt-6 space-y-2.5">
          <div className="flex gap-3">
            {step > 1 && (
              <button
                type="button"
                onClick={prevStep}
                className="px-5 py-3.5 rounded-full bg-white text-[#0c1f57] font-bold text-sm border border-pink-100 shadow-sm active:scale-95 transition"
              >
                Back
              </button>
            )}
            <button
              type="button"
              onClick={nextStep}
              className="flex-1 bg-sweet-btn text-white font-bold text-base py-3.5 rounded-full shadow-lg shadow-pink-500/30 flex items-center justify-center gap-2 active:scale-[0.98] transition"
            >
              <span>{step === totalSteps ? 'Complete Profile' : 'Next'}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              showToast('Progress saved! You can resume anytime.');
              loginUser(onboarding.fullName);
            }}
            className="w-full text-center text-xs font-bold text-[#0c1f57]/60 hover:text-[#ec0075]"
          >
            Save & Resume Later
          </button>
        </div>
      </div>
    </div>
  );
};

interface FieldCardProps {
  icon: React.ReactNode;
  label: string;
  required?: boolean;
  rightIcon?: React.ReactNode;
  children: React.ReactNode;
}

const FieldCard: React.FC<FieldCardProps> = ({ icon, label, required, rightIcon, children }) => (
  <div className="bg-white rounded-2xl px-4 py-2.5 shadow-[0_2px_10px_rgba(12,31,87,0.04)] border border-pink-100/80 flex items-center gap-3.5">
    <div className="shrink-0 w-7 flex items-center justify-center">{icon}</div>
    <div className="flex-1 min-w-0">
      <div className="text-[11px] font-semibold text-[#0c1f57]/75 leading-tight">
        {label} {required && <span className="text-[#ec0075]">*</span>}
      </div>
      <div className="mt-0.5">{children}</div>
    </div>
    {rightIcon && <div className="shrink-0">{rightIcon}</div>}
  </div>
);
