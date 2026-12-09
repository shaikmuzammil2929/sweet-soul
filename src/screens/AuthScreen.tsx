import React, { useState } from 'react';
import { ArrowRight, Check, Lock, Mail, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PHOTOS } from '../data/mockData';

export const AuthScreen: React.FC = () => {
  const { loginUser, navigate, showToast, sections } = useApp();
  const authSec = sections.auth_hero?.fields || {};
  const [authMode, setAuthMode] = useState<'otp' | 'email'>('otp');
  const [mobile, setMobile] = useState('9840123456');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('1234');
  const [email, setEmail] = useState('anjali@sweetsouls.in');
  const [password, setPassword] = useState('••••••••');
  const [acceptedTerms, setAcceptedTerms] = useState(true);

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!acceptedTerms) {
      showToast('Please accept Terms & Conditions and Privacy Policy');
      return;
    }
    if (mobile.replace(/\D/g, '').length < 10) {
      showToast('Please enter a valid 10-digit mobile number');
      return;
    }
    setOtpSent(true);
    showToast(`OTP sent to +91 ${mobile} (Demo OTP: 1234)`);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.trim().length < 4) {
      showToast('Enter 4-digit OTP');
      return;
    }
    loginUser(mobile);
  };

  const handleEmailLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!acceptedTerms) {
      showToast('Please accept Terms & Conditions and Privacy Policy');
      return;
    }
    loginUser(email);
  };

  return (
    <div className="relative flex flex-col min-h-[100dvh] sm:min-h-[780px] bg-sweet-canvas overflow-hidden">
      {/* Top Wave Header with Logo */}
      <div className="relative bg-sweet-header pt-4 pb-8 px-4 flex justify-center items-center z-20">
        <div className="bg-white/95 backdrop-blur-sm px-4 py-1.5 rounded-full shadow-md border border-white/60">
          <img
            src="/assets/logo.png"
            alt="Sweet Souls Matrimony"
            className="h-9 w-auto object-contain"
          />
        </div>
        <svg
          viewBox="0 0 400 28"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 w-full h-6 pointer-events-none"
        >
          <path
            d="M0,10 C120,28 240,0 400,14 L400,28 L0,28 Z"
            fill="rgba(255,42,146,0.45)"
          />
          <path
            d="M0,18 C140,30 260,4 400,18 L400,28 L0,28 Z"
            fill="transparent"
          />
        </svg>
      </div>

      {/* Hero Couple Image + Floating Hearts */}
      <div className="relative -mt-4 h-56 sm:h-60 w-full overflow-hidden shrink-0">
        <img
          src={authSec.heroImageUrl || PHOTOS.coupleHero}
          alt="Happy Couple"
          className="w-full h-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-blue-900/10 via-transparent to-[#fdf4fa]" />
        {/* Floating Pink Double Hearts (matching image copy 2.png) */}
        <svg
          viewBox="0 0 80 70"
          className="absolute top-6 right-5 w-16 h-14 drop-shadow-sm animate-float-slow"
        >
          <path
            d="M28 52 C14 40 6 30 6 19 C6 11 12 6 19 6 C24 6 28 9 30 13 C32 9 36 6 41 6 C48 6 54 11 54 19 C54 30 46 40 32 52 L30 54 Z"
            fill="none"
            stroke="#ff148a"
            strokeWidth="3.2"
          />
          <path
            d="M52 56 C41 47 35 39 35 30 C35 24 40 20 45 20 C49 20 52 22 54 25 C56 22 59 20 63 20 C68 20 73 24 73 30 C73 39 67 47 56 56 L54 58 Z"
            fill="none"
            stroke="#ff148a"
            strokeWidth="2.8"
          />
        </svg>
      </div>

      {/* Main Curved White/Blush Auth Card */}
      <div className="relative z-10 -mt-8 flex-1 rounded-t-[34px] bg-gradient-to-b from-white/95 via-[#fdf4fa] to-[#fae8f6] px-6 pt-5 pb-10 shadow-[0_-10px_30px_rgba(12,31,87,0.08)] flex flex-col justify-between">
        <div>
          <h1 className="text-[26px] font-extrabold text-center text-[#0c1f57] tracking-tight">
            {authSec.heading || 'Find Your Life Partner'}
          </h1>
          <div className="flex items-center justify-center gap-2 mt-1 mb-5 text-xs sm:text-[13px] font-semibold text-[#0c1f57]/80">
            <span className="text-[#0c1f57]/60">🌿</span>
            <span>{authSec.subheading || 'Trusted Matrimony for Serious Relationships'}</span>
            <span className="text-[#0c1f57]/60">🌿</span>
          </div>

          {authMode === 'otp' ? (
            !otpSent ? (
              <form onSubmit={handleSendOtp} className="space-y-3.5">
                <div className="flex items-center bg-white rounded-full px-4 py-3 shadow-sm border border-pink-100 focus-within:border-[#ec0075] focus-within:ring-2 focus-within:ring-pink-200 transition">
                  <Phone className="w-5 h-5 text-[#0c1f57] mr-2.5 shrink-0" />
                  <span className="font-bold text-[#0c1f57] text-sm pr-3 border-r border-slate-200">
                    +91
                  </span>
                  <input
                    type="tel"
                    maxLength={10}
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="Enter mobile number"
                    className="w-full pl-3 bg-transparent text-sm font-semibold text-[#0c1f57] placeholder:text-slate-400 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-sweet-btn text-white font-bold text-base py-3.5 rounded-full shadow-lg shadow-pink-500/30 flex items-center justify-center gap-2 active:scale-[0.98] transition"
                >
                  <span>Send OTP</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-3.5">
                <div className="text-center text-xs font-semibold text-[#0c1f57]/75">
                  Enter 4-digit OTP sent to <span className="text-[#ec0075]">+91 {mobile}</span>
                </div>
                <input
                  type="text"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="Enter OTP (1234)"
                  className="w-full text-center tracking-[0.5em] bg-white rounded-full px-4 py-3 shadow-sm border border-pink-200 text-lg font-extrabold text-[#0c1f57] focus:outline-none focus:border-[#ec0075]"
                />
                <button
                  type="submit"
                  className="w-full bg-sweet-btn text-white font-bold text-base py-3.5 rounded-full shadow-lg shadow-pink-500/30 flex items-center justify-center gap-2 active:scale-[0.98] transition"
                >
                  <span>Verify & Continue</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setOtpSent(false)}
                  className="w-full text-xs font-bold text-[#0c1f57]/70 hover:text-[#ec0075]"
                >
                  Change mobile number
                </button>
              </form>
            )
          ) : (
            <form onSubmit={handleEmailLogin} className="space-y-3">
              <div className="flex items-center bg-white rounded-full px-4 py-3 shadow-sm border border-pink-100">
                <Mail className="w-5 h-5 text-[#0c1f57] mr-3" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="w-full bg-transparent text-sm font-semibold text-[#0c1f57] focus:outline-none"
                />
              </div>
              <div className="flex items-center bg-white rounded-full px-4 py-3 shadow-sm border border-pink-100">
                <Lock className="w-5 h-5 text-[#0c1f57] mr-3" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full bg-transparent text-sm font-semibold text-[#0c1f57] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-sweet-btn text-white font-bold text-base py-3.5 rounded-full shadow-lg shadow-pink-500/30 flex items-center justify-center gap-2 active:scale-[0.98] transition"
              >
                <span>Sign In</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </form>
          )}

          {/* Terms & Conditions Acceptance (SOW 3.1) */}
          <label className="flex items-center justify-center gap-2 mt-3 text-[11px] text-[#0c1f57]/75 cursor-pointer">
            <button
              type="button"
              onClick={() => setAcceptedTerms(!acceptedTerms)}
              className={`w-4 h-4 rounded flex items-center justify-center border transition ${
                acceptedTerms
                  ? 'bg-[#ec0075] border-[#ec0075] text-white'
                  : 'bg-white border-slate-300'
              }`}
            >
              {acceptedTerms && <Check className="w-3 h-3 stroke-[3]" />}
            </button>
            <span>
              I accept{' '}
              <button
                type="button"
                onClick={() => navigate('static-page', { staticSlug: 'terms' })}
                className="text-[#0a4bb5] underline font-semibold"
              >
                Terms
              </button>{' '}
              &{' '}
              <button
                type="button"
                onClick={() => navigate('static-page', { staticSlug: 'privacy' })}
                className="text-[#0a4bb5] underline font-semibold"
              >
                Privacy Policy
              </button>
            </span>
          </label>

          {/* OR Divider */}
          <div className="flex items-center gap-3 my-4">
            <div className="h-px flex-1 bg-[#0c1f57]/15" />
            <span className="text-xs font-extrabold text-[#0c1f57]">OR</span>
            <div className="h-px flex-1 bg-[#0c1f57]/15" />
          </div>

          {/* Continue with Google */}
          <button
            type="button"
            onClick={() => loginUser('google-user@gmail.com')}
            className="w-full bg-white rounded-full py-3 px-4 shadow-sm border border-slate-200/80 flex items-center justify-center gap-3 font-bold text-sm text-[#0c1f57] hover:bg-slate-50 active:scale-[0.98] transition"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>

          {/* Email login toggle */}
          <div className="text-center mt-3">
            <button
              type="button"
              onClick={() => setAuthMode(authMode === 'otp' ? 'email' : 'otp')}
              className="text-xs font-bold text-[#0a4bb5] hover:underline"
            >
              {authMode === 'otp' ? 'Use Email & Password instead' : 'Use Mobile Number + OTP'}
            </button>
          </div>
        </div>

        {/* Create Account CTA */}
        <div className="text-center mt-5">
          <p className="text-sm font-semibold text-[#0c1f57]">
            New to Sweet Souls Matrimony?
          </p>
          <button
            type="button"
            onClick={() => navigate('onboarding')}
            className="text-base font-extrabold text-[#ec0075] hover:underline mt-0.5"
          >
            Create Account
          </button>
        </div>
      </div>

      {/* Bottom Blue/Pink Wave Accent */}
      <svg
        viewBox="0 0 400 30"
        preserveAspectRatio="none"
        className="w-full h-6 shrink-0 bg-[#fae8f6]"
      >
        <path
          d="M0,14 C100,2 220,28 400,8 L400,30 L0,30 Z"
          fill="#ff2a92"
        />
        <path
          d="M0,22 C130,8 260,30 400,14 L400,30 L0,30 Z"
          fill="#0a4bb5"
        />
      </svg>
    </div>
  );
};
