import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Phone,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PHOTOS } from '../data/mockData';
import { api } from '../services/api';

declare global {
  interface Window {
    google?: any;
  }
}

const GOOGLE_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID ||
  '68030438992-hlo8i737657flbhbvgu14nli7vvag9nb.apps.googleusercontent.com';

export const AuthScreen: React.FC = () => {
  const {
    setAuthSession,
    resetTokenFromUrl,
    clearResetToken,
    navigate,
    showToast,
    sections,
    platformSettings,
  } = useApp();
  const authSec = sections.auth_hero?.fields || {};

  const [view, setView] = useState<'login' | 'register' | 'forgot' | 'reset'>(
    resetTokenFromUrl ? 'reset' : 'login'
  );
  const [loginMethod, setLoginMethod] = useState<'password' | 'otp'>('password');

  // Login fields
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [loginOtpSent, setLoginOtpSent] = useState(false);
  const [loginOtp, setLoginOtp] = useState('');
  const [loginOtpToken, setLoginOtpToken] = useState('');

  // Register fields
  const [regForm, setRegForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    gender: 'Female',
    city: '',
    otp: '',
  });
  const [regOtpSent, setRegOtpSent] = useState(false);
  const [regOtpToken, setRegOtpToken] = useState('');

  // Forgot / Reset fields
  const [forgotEmail, setForgotEmail] = useState('');
  const [resetNewPass, setResetNewPass] = useState('');
  const [resetConfirmPass, setResetConfirmPass] = useState('');

  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const googleBtnRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (resetTokenFromUrl) setView('reset');
  }, [resetTokenFromUrl]);

  // Initialize Real Google Sign-In button
  useEffect(() => {
    if (view !== 'login' && view !== 'register') return;
    const timer = setInterval(() => {
      if (window.google?.accounts?.id && googleBtnRef.current) {
        clearInterval(timer);
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: async (response: { credential?: string }) => {
            if (!response.credential) return;
            setLoading(true);
            setErrorMsg('');
            try {
              const res = await api.googleLogin(response.credential);
              showToast(`Welcome, ${res.user.fullName}!`);
              setAuthSession(res.token, res.user);
            } catch (err: any) {
              setErrorMsg(err.message || 'Google login failed');
            } finally {
              setLoading(false);
            }
          },
        });
        googleBtnRef.current.innerHTML = '';
        window.google.accounts.id.renderButton(googleBtnRef.current, {
          theme: 'outline',
          size: 'large',
          shape: 'pill',
          width: 310,
          text: 'continue_with',
        });
      }
    }, 300);
    return () => clearInterval(timer);
  }, [view]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!acceptedTerms) {
      setErrorMsg('Please accept Terms & Conditions and Privacy Policy');
      return;
    }
    setLoading(true);
    try {
      if (loginMethod === 'otp' && !loginOtpSent) {
        const res = await api.sendUserOtp({ target: identifier, channel: 'email', purpose: 'login' });
        setLoginOtpToken(res.otpToken || '');
        setLoginOtpSent(true);
        showToast(res.message);
      } else {
        const res = await api.loginUser({
          identifier,
          password: loginMethod === 'otp' ? undefined : password,
          otp: loginMethod === 'otp' ? loginOtp : undefined,
          otpToken: loginMethod === 'otp' ? loginOtpToken : undefined,
          rememberMe,
        });
        showToast(`Welcome back, ${res.user.fullName}!`);
        setAuthSession(res.token, res.user);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSendRegOtp = async () => {
    setErrorMsg('');
    if (!regForm.email.includes('@')) {
      setErrorMsg('Enter a valid email address to receive your OTP');
      return;
    }
    setLoading(true);
    try {
      const res = await api.sendUserOtp({
        target: regForm.email,
        channel: 'email',
        purpose: 'register',
        name: regForm.fullName || 'Member',
      });
      setRegOtpToken(res.otpToken || '');
      setRegOtpSent(true);
      showToast(res.message);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to send OTP email');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!acceptedTerms) {
      setErrorMsg('Please accept Terms & Conditions');
      return;
    }
    setLoading(true);
    try {
      const res = await api.registerUser({
        ...regForm,
        otpToken: regOtpToken,
        otpChannel: 'email',
      });
      showToast('Account created! Welcome to Sweet Souls Matrimony');
      setAuthSession(res.token, res.user);
    } catch (err: any) {
      setErrorMsg(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const res = await api.forgotPassword(forgotEmail);
      showToast(res.message);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to send reset link');
    } finally {
      setLoading(false);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (resetNewPass !== resetConfirmPass) {
      setErrorMsg('Passwords do not match');
      return;
    }
    if (!resetTokenFromUrl) {
      setErrorMsg('Missing password reset token');
      return;
    }
    setLoading(true);
    try {
      const res = await api.resetPassword(resetTokenFromUrl, resetNewPass);
      showToast(res.message);
      clearResetToken();
      setView('login');
      setPassword('');
    } catch (err: any) {
      setErrorMsg(err.message || 'Password reset failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex flex-col min-h-[100dvh] sm:min-h-[780px] bg-sweet-canvas overflow-hidden">
      {/* Top Wave Header with Logo */}
      <div className="relative bg-sweet-header pt-4 pb-8 px-4 flex justify-center items-center z-20">
        <div className="bg-white/95 backdrop-blur-sm px-4 py-1.5 rounded-full shadow-md border border-white/60">
          <img
            src={platformSettings.logo_url || '/assets/logo.png'}
            alt={platformSettings.platform_name}
            className="h-9 w-auto object-contain"
          />
        </div>
      </div>

      {/* Hero Couple Image */}
      <div className="relative -mt-4 h-52 sm:h-56 w-full overflow-hidden shrink-0">
        <img
          src={authSec.heroImageUrl || PHOTOS.coupleHero}
          alt="Happy Couple"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-blue-900/10 via-transparent to-[#fdf4fa]" />
      </div>

      {/* Main Curved Auth Card */}
      <div className="relative z-10 -mt-5 flex-1 rounded-t-[34px] bg-gradient-to-b from-white/95 via-[#fdf4fa] to-[#fae8f6] px-6 pt-5 pb-8 shadow-[0_-10px_30px_rgba(12,31,87,0.08)] flex flex-col justify-between">
        <div>
          <h1 className="text-[23px] font-extrabold text-center text-[#0c1f57] tracking-tight">
            {view === 'register'
              ? 'Create Your Account'
              : view === 'forgot'
              ? 'Forgot Password'
              : view === 'reset'
              ? 'Set New Password'
              : authSec.heading || 'Find Your Life Partner'}
          </h1>
          <p className="text-center text-xs font-semibold text-[#0c1f57]/75 mt-1 mb-4">
            {authSec.subheading || 'Trusted Matrimony for Serious Relationships'}
          </p>

          {errorMsg && (
            <div className="mb-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold px-3.5 py-2.5 rounded-2xl">
              {errorMsg}
            </div>
          )}

          {/* LOGIN VIEW */}
          {view === 'login' && (
            <div className="space-y-3">
              {/* Method Switcher */}
              <div className="grid grid-cols-2 gap-1.5 bg-white p-1 rounded-full border border-pink-100 text-[11px] font-bold">
                {(
                  [
                    { id: 'password', label: 'Email / Mobile' },
                    { id: 'otp', label: 'Email OTP' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setLoginMethod(m.id);
                      setErrorMsg('');
                    }}
                    className={`py-1.5 rounded-full transition ${
                      loginMethod === m.id ? 'bg-sweet-btn text-white shadow' : 'text-[#0c1f57]/75'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <form onSubmit={handleLoginSubmit} className="space-y-2.5">
                <div className="flex items-center bg-white rounded-full px-4 py-2.5 shadow-sm border border-pink-100">
                  <Mail className="w-4 h-4 text-[#0c1f57] mr-2.5 shrink-0" />
                  <input
                    type={loginMethod === 'otp' ? 'email' : 'text'}
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder={loginMethod === 'otp' ? 'Enter email address for OTP' : 'Enter email or mobile number'}
                    className="w-full bg-transparent text-sm font-semibold text-[#0c1f57] focus:outline-none"
                  />
                </div>

                {loginMethod !== 'otp' ? (
                  <div className="flex items-center bg-white rounded-full px-4 py-2.5 shadow-sm border border-pink-100">
                    <Lock className="w-4 h-4 text-[#0c1f57] mr-2.5 shrink-0" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                      className="w-full bg-transparent text-sm font-semibold text-[#0c1f57] focus:outline-none"
                    />
                  </div>
                ) : (
                  loginOtpSent && (
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={loginOtp}
                      onChange={(e) => setLoginOtp(e.target.value)}
                      placeholder="Enter 6-digit Email OTP"
                      className="w-full text-center tracking-[0.4em] bg-white rounded-full px-4 py-2.5 shadow-sm border border-pink-200 text-base font-extrabold text-[#0c1f57]"
                    />
                  )
                )}

                <div className="flex items-center justify-between text-xs px-1">
                  <label className="flex items-center gap-1.5 font-semibold text-[#0c1f57]/75 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="accent-[#ec0075]"
                    />
                    Remember me
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setView('forgot');
                      setErrorMsg('');
                    }}
                    className="font-bold text-[#ec0075] hover:underline"
                  >
                    Forgot Password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-sweet-btn text-white font-bold text-sm py-3 rounded-full shadow-lg shadow-pink-500/30 flex items-center justify-center gap-2 active:scale-[0.98] transition disabled:opacity-70"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <span>
                        {loginMethod === 'otp' && !loginOtpSent ? 'Send Email OTP' : 'Sign In'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              {/* OR + Real Google Sign-In */}
              <div className="flex items-center gap-3 my-2">
                <div className="h-px flex-1 bg-[#0c1f57]/15" />
                <span className="text-[11px] font-extrabold text-[#0c1f57]">OR</span>
                <div className="h-px flex-1 bg-[#0c1f57]/15" />
              </div>

              <div className="flex justify-center">
                <div ref={googleBtnRef} className="min-h-[40px] flex items-center justify-center" />
              </div>
            </div>
          )}

          {/* REGISTER VIEW */}
          {view === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-2.5">
              <div className="flex items-center bg-white rounded-full px-4 py-2 border border-pink-100">
                <User className="w-4 h-4 text-[#0c1f57] mr-2.5" />
                <input
                  required
                  placeholder="Full Name *"
                  value={regForm.fullName}
                  onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })}
                  className="w-full bg-transparent text-xs font-semibold focus:outline-none"
                />
              </div>

              <div className="flex items-center bg-white rounded-full pl-4 pr-1.5 py-1.5 border border-pink-100 gap-2">
                <Mail className="w-4 h-4 text-[#0c1f57] shrink-0" />
                <input
                  required
                  type="email"
                  placeholder="Email Address *"
                  value={regForm.email}
                  onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                  className="w-full bg-transparent text-xs font-semibold focus:outline-none"
                />
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleSendRegOtp}
                  className="px-3 py-1.5 rounded-full bg-pink-50 text-[#ec0075] text-[11px] font-extrabold shrink-0"
                >
                  {regOtpSent ? 'Resend OTP' : 'Send OTP'}
                </button>
              </div>

              {regOtpSent && (
                <input
                  required
                  maxLength={6}
                  placeholder="Enter 6-digit OTP from Gmail inbox *"
                  value={regForm.otp}
                  onChange={(e) => setRegForm({ ...regForm, otp: e.target.value })}
                  className="w-full text-center tracking-[0.35em] bg-white rounded-full px-4 py-2 border border-pink-200 text-sm font-extrabold text-[#0c1f57]"
                />
              )}

              <div className="flex items-center bg-white rounded-full px-4 py-2 border border-pink-100">
                <Phone className="w-4 h-4 text-[#0c1f57] mr-2.5" />
                <input
                  required
                  type="tel"
                  placeholder="Mobile Number *"
                  value={regForm.phone}
                  onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                  className="w-full bg-transparent text-xs font-semibold focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <select
                  value={regForm.gender}
                  onChange={(e) => setRegForm({ ...regForm, gender: e.target.value })}
                  className="bg-white rounded-full px-3.5 py-2 border border-pink-100 text-xs font-bold text-[#0c1f57]"
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                </select>
                <input
                  placeholder="City"
                  value={regForm.city}
                  onChange={(e) => setRegForm({ ...regForm, city: e.target.value })}
                  className="bg-white rounded-full px-3.5 py-2 border border-pink-100 text-xs font-semibold"
                />
              </div>

              <div className="flex items-center bg-white rounded-full px-4 py-2 border border-pink-100">
                <Lock className="w-4 h-4 text-[#0c1f57] mr-2.5" />
                <input
                  required
                  type="password"
                  minLength={6}
                  placeholder="Create Password (min 6 chars) *"
                  value={regForm.password}
                  onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                  className="w-full bg-transparent text-xs font-semibold focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-sweet-btn text-white font-bold text-sm py-3 rounded-full shadow-lg flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Verify & Create Account'}
              </button>
            </form>
          )}

          {/* FORGOT PASSWORD VIEW */}
          {view === 'forgot' && (
            <form onSubmit={handleForgotSubmit} className="space-y-3">
              <p className="text-xs text-[#0c1f57]/75 text-center">
                Enter your registered email address. We will send a secure password reset link directly to your inbox.
              </p>
              <div className="flex items-center bg-white rounded-full px-4 py-2.5 border border-pink-100">
                <Mail className="w-4 h-4 text-[#0c1f57] mr-2.5" />
                <input
                  required
                  type="email"
                  placeholder="Registered email address"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  className="w-full bg-transparent text-sm font-semibold focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-sweet-btn text-white font-bold text-sm py-3 rounded-full shadow-lg flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Send Reset Link'}
              </button>
              <button
                type="button"
                onClick={() => setView('login')}
                className="w-full text-xs font-bold text-[#0a4bb5]"
              >
                Back to Sign In
              </button>
            </form>
          )}

          {/* RESET PASSWORD VIEW (from Email Link) */}
          {view === 'reset' && (
            <form onSubmit={handleResetSubmit} className="space-y-3">
              <div className="flex items-center bg-white rounded-full px-4 py-2.5 border border-pink-100">
                <KeyRound className="w-4 h-4 text-[#0c1f57] mr-2.5" />
                <input
                  required
                  type="password"
                  minLength={6}
                  placeholder="New Password (min 6 chars)"
                  value={resetNewPass}
                  onChange={(e) => setResetNewPass(e.target.value)}
                  className="w-full bg-transparent text-sm font-semibold focus:outline-none"
                />
              </div>
              <div className="flex items-center bg-white rounded-full px-4 py-2.5 border border-pink-100">
                <Lock className="w-4 h-4 text-[#0c1f57] mr-2.5" />
                <input
                  required
                  type="password"
                  minLength={6}
                  placeholder="Confirm New Password"
                  value={resetConfirmPass}
                  onChange={(e) => setResetConfirmPass(e.target.value)}
                  className="w-full bg-transparent text-sm font-semibold focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-sweet-btn text-white font-bold text-sm py-3 rounded-full shadow-lg"
              >
                {loading ? 'Updating Password...' : 'Update Password'}
              </button>
            </form>
          )}

          {/* Terms Acceptance */}
          {(view === 'login' || view === 'register') && (
            <label className="flex items-center justify-center gap-2 mt-3 text-[11px] text-[#0c1f57]/75 cursor-pointer">
              <button
                type="button"
                onClick={() => setAcceptedTerms(!acceptedTerms)}
                className={`w-4 h-4 rounded flex items-center justify-center border ${
                  acceptedTerms ? 'bg-[#ec0075] border-[#ec0075] text-white' : 'bg-white border-slate-300'
                }`}
              >
                {acceptedTerms && <Check className="w-3 h-3 stroke-[3]" />}
              </button>
              <span>
                I accept{' '}
                <button type="button" onClick={() => navigate('static-page', { staticSlug: 'terms' })} className="text-[#0a4bb5] underline font-semibold">
                  Terms
                </button>{' '}
                &amp;{' '}
                <button type="button" onClick={() => navigate('static-page', { staticSlug: 'privacy' })} className="text-[#0a4bb5] underline font-semibold">
                  Privacy Policy
                </button>
              </span>
            </label>
          )}
        </div>

        {/* Footer Switch */}
        <div className="text-center mt-4">
          {view === 'register' ? (
            <button type="button" onClick={() => { setView('login'); setErrorMsg(''); }} className="text-sm font-extrabold text-[#ec0075] hover:underline">
              Already have an account? Sign In
            </button>
          ) : (
            <>
              <p className="text-xs font-semibold text-[#0c1f57]">New to Sweet Souls Matrimony?</p>
              <button type="button" onClick={() => { setView('register'); setErrorMsg(''); }} className="text-sm font-extrabold text-[#ec0075] hover:underline mt-0.5">
                Create Account
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
