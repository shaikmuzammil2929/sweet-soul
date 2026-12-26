import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  Crown,
  Heart,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const FAQS = [
  {
    q: 'Why must I register and log in to view member profiles?',
    a: 'To protect every member’s privacy and safety, full profiles, photos, and contact details are strictly restricted to registered, logged-in, and verified 18+ members.',
  },
  {
    q: 'Which areas and communities does Sweet Souls Matrimony serve?',
    a: 'We operate 24x7 online from Hyderabad, serving families across Telangana, Andhra Pradesh, major Indian cities, and global NRI communities across Hindu, Muslim, Christian, and all Telugu & Indian communities.',
  },
  {
    q: 'How does profile & ID verification work?',
    a: 'All registrants verify their email or mobile via OTP. Submitting a government ID proof (Aadhaar, PAN, Driving Licence, Passport, or Voter ID) is optional—only profiles whose submitted ID is manually reviewed and approved by our admin team receive the Verified badge. ID proofs are stored privately and never shown publicly.',
  },
  {
    q: 'Are GST, plan durations, and the Refund Policy clear?',
    a: 'Yes. Free Soul is a 7-day free trial (₹0). All paid plans clearly show base price, validity (1, 3, or 6 months), and 18% GST before checkout. Paid membership fees are non-refundable once contact views or chat benefits are utilized; duplicate or failed Razorpay charges without plan activation are refunded in full within 5–7 business days.',
  },
  {
    q: 'How do I contact customer support or raise a complaint?',
    a: 'You can reach our 24x7 online support team by phone at +91 7989133869, WhatsApp, email at sweetsoulsmatrimony69@gmail.com, or through the in-app Customer Support & Complaints portal.',
  },
];

export const LandingHomeScreen: React.FC = () => {
  const { navigate, plans, platformSettings, isAuthenticated } = useApp();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const phoneRaw = String(platformSettings?.contact_number || '7989133869').replace(/\D/g, '');
  const phoneDisplay = phoneRaw.length === 10 ? `+91 ${phoneRaw}` : `+${phoneRaw}`;
  const supportEmail = platformSettings?.support_email || 'sweetsoulsmatrimony69@gmail.com';
  const address = platformSettings?.contact_address || 'Sweet Souls Matrimony Services, Hyderabad, Telangana – 500001, India (24x7 Online Service)';

  return (
    <div className="flex flex-col min-h-[100dvh] bg-sweet-canvas text-[#0c1f57]">
      {/* Responsive Public Top Navigation */}
      <header className="sticky top-0 z-30 bg-sweet-header text-white shadow-md">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="flex items-center gap-2.5 bg-white/95 px-3.5 py-1.5 rounded-full shadow-sm min-w-0 max-w-full"
          >
            <img
              src={platformSettings?.logo_url || '/assets/logo.png'}
              alt="Sweet Souls Matrimony"
              className="h-7 sm:h-8 w-auto object-contain shrink-0"
            />
            <span className="text-sm sm:text-base font-extrabold text-[#0c1f57] truncate">
              Sweet Souls Matrimony
            </span>
          </button>

          <nav className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs font-bold">
            <button
              type="button"
              onClick={() => navigate('static-page', { staticSlug: 'about' })}
              className="hover:text-amber-200 transition px-1.5 py-1"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => navigate('subscriptions')}
              className="hover:text-amber-200 transition px-1.5 py-1"
            >
              Membership
            </button>
            <button
              type="button"
              onClick={() => navigate('static-page', { staticSlug: 'privacy' })}
              className="hover:text-amber-200 transition px-1.5 py-1"
            >
              Privacy
            </button>
            <button
              type="button"
              onClick={() => navigate('static-page', { staticSlug: 'terms' })}
              className="hover:text-amber-200 transition px-1.5 py-1"
            >
              Terms
            </button>
            {isAuthenticated ? (
              <button
                type="button"
                onClick={() => navigate('home')}
                className="px-4 py-1.5 rounded-full bg-white text-[#ec0075] font-extrabold shadow hover:bg-pink-50 transition"
              >
                Dashboard
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate('auth')}
                className="px-4 py-1.5 rounded-full bg-white text-[#ec0075] font-extrabold shadow hover:bg-pink-50 transition"
              >
                Login / Register
              </button>
            )}
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="px-4 pt-8 pb-10 sm:py-12 max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-100/90 text-[#ec0075] text-xs font-extrabold">
            <Clock className="w-3.5 h-3.5" />
            <span>24x7 Online Matrimony Service • Trusted Family Matchmaking</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight text-[#0c1f57]">
            Find Your Life Partner with Privacy-First Matchmaking
          </h1>
          <p className="text-sm sm:text-base text-[#0c1f57]/80 leading-relaxed">
            Sweet Souls Matrimony connects 18+ brides and grooms across{' '}
            <strong>Telangana, Andhra Pradesh, Pan-India, and NRI communities</strong>. Every registrant
            completes email/phone OTP verification, and members who submit an optional government ID
            approved by our admin team earn the <strong>Verified</strong> badge. Member profiles stay strictly private until you register and log in.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => navigate('auth')}
              className="px-6 py-3 rounded-full bg-sweet-btn text-white font-extrabold text-sm shadow-lg shadow-pink-500/30 flex items-center gap-2 hover:opacity-95 transition"
            >
              <UserPlus className="w-4 h-4" />
              <span>Register Free</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href={`tel:${phoneRaw}`}
              className="px-5 py-3 rounded-full bg-white text-[#0c1f57] font-extrabold text-sm border border-pink-200 shadow-sm flex items-center gap-2 hover:bg-pink-50 transition"
            >
              <Phone className="w-4 h-4 text-[#ec0075]" />
              <span>Call {phoneDisplay}</span>
            </a>
            <a
              href={`https://wa.me/91${phoneRaw.slice(-10)}?text=${encodeURIComponent('Hello Sweet Souls Matrimony, I would like to know more about registration and membership plans.')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 rounded-full bg-emerald-600 text-white font-extrabold text-sm shadow-sm flex items-center gap-2 hover:bg-emerald-700 transition"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Us</span>
            </a>
          </div>

          <div className="grid grid-cols-3 gap-2.5 pt-2">
            <div className="bg-white rounded-2xl p-3 border border-pink-100 shadow-2xs">
              <ShieldCheck className="w-5 h-5 text-emerald-600 mb-1" />
              <p className="text-xs font-extrabold">Optional ID Badge</p>
              <p className="text-[11px] text-[#0c1f57]/70">Verified badge on admin approval</p>
            </div>
            <div className="bg-white rounded-2xl p-3 border border-pink-100 shadow-2xs">
              <Lock className="w-5 h-5 text-[#ec0075] mb-1" />
              <p className="text-xs font-extrabold">100% Private</p>
              <p className="text-[11px] text-[#0c1f57]/70">Profiles locked to members</p>
            </div>
            <div className="bg-white rounded-2xl p-3 border border-pink-100 shadow-2xs">
              <Users className="w-5 h-5 text-[#0a4bb5] mb-1" />
              <p className="text-xs font-extrabold">All Communities</p>
              <p className="text-[11px] text-[#0c1f57]/70">AP, TS, India &amp; NRI</p>
            </div>
          </div>
        </div>

        <div className="relative rounded-3xl overflow-hidden shadow-xl border-4 border-white bg-white">
          <img
            src="/assets/splash.png"
            alt="Sweet Souls Matrimony"
            className="w-full max-h-[460px] object-cover object-top"
          />
        </div>
      </section>

      {/* How It Works */}
      <section className="px-4 py-8 bg-white/80 border-y border-pink-100">
        <div className="max-w-6xl mx-auto space-y-5">
          <div className="text-center">
            <h2 className="text-2xl font-extrabold">How Sweet Souls Matrimony Works</h2>
            <p className="text-xs sm:text-sm text-[#0c1f57]/70 mt-1">
              Simple, transparent 4-step matchmaking designed for families and working professionals
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { step: '01', title: 'Register & Verify Email', desc: 'Create your account with email OTP or Google Sign-In (18+ only).' },
              { step: '02', title: 'Complete Family & Career Profile', desc: 'Add education, profession, family background, lifestyle, and photos.' },
              { step: '03', title: 'Optional ID Proof for Verified Badge', desc: 'ID submission is optional; profiles whose ID proof is approved by our admin team receive the Verified badge.' },
              { step: '04', title: 'Connect Safely with Members', desc: 'Send interests, chat safely, and connect with registered families.' },
            ].map((item) => (
              <div key={item.step} className="bg-sweet-canvas rounded-2xl p-4 border border-pink-100 space-y-1.5">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-pink-100 text-[#ec0075] text-[11px] font-extrabold">
                  Step {item.step}
                </span>
                <h3 className="text-sm font-extrabold">{item.title}</h3>
                <p className="text-xs text-[#0c1f57]/75 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Transparent Membership Plans */}
      <section className="px-4 py-10 max-w-6xl mx-auto w-full space-y-5">
        <div className="text-center">
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-extrabold">
            <Crown className="w-3.5 h-3.5" /> Transparent Pricing • +18% GST Applies on Paid Plans
          </span>
          <h2 className="text-2xl font-extrabold mt-2">Membership Plans</h2>
          <p className="text-xs sm:text-sm text-[#0c1f57]/70 mt-1">
            Start free or upgrade for verified contact views, personal chat, and priority visibility.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {plans.filter((p) => p.active !== false).slice(0, 6).map((plan) => {
            const oneMonth = plan.id === 'free' ? 0 : Number(plan.durationPrices?.['1'] ?? plan.price ?? 0);
            const threeMonth = plan.id === 'free' ? 0 : Number(plan.durationPrices?.['3'] ?? plan.price ?? 0);
            return (
              <div
                key={plan.id}
                className={`bg-white rounded-3xl p-5 border shadow-sm flex flex-col justify-between space-y-4 ${
                  plan.mostPopular ? 'border-[#ec0075] ring-2 ring-pink-200' : 'border-pink-100'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-extrabold">{plan.name}</h3>
                    {plan.mostPopular && (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#ec0075] text-white text-[10px] font-extrabold">
                        Popular
                      </span>
                    )}
                  </div>
                  <p className="text-2xl font-extrabold text-[#ec0075]">
                    {plan.id === 'free' ? '₹0' : `₹${oneMonth.toLocaleString('en-IN')}`}
                    <span className="text-xs font-semibold text-[#0c1f57]/70">
                      {plan.id === 'free' ? ' / 7 Days' : ' / 1 Month (+18% GST)'}
                    </span>
                  </p>
                  {plan.id !== 'free' && (
                    <p className="text-[11px] font-bold text-[#0c1f57]/70">
                      3 Months: ₹{threeMonth.toLocaleString('en-IN')} (+18% GST)
                    </p>
                  )}
                  <p className="text-xs text-[#0c1f57]/75">{plan.description}</p>
                  <ul className="text-xs space-y-1 pt-1 text-[#0c1f57]/80">
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{plan.limits.profileViews} Profile Views</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{plan.limits.contactViews} Verified Contact Views</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{plan.limits.chatAccess ? 'Direct Member Chat Included' : 'Basic Interest Requests'}</span>
                    </li>
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => navigate(isAuthenticated ? 'subscriptions' : 'auth')}
                  className="w-full py-2.5 rounded-full bg-sweet-btn text-white font-bold text-xs shadow-sm"
                >
                  {isAuthenticated ? 'Choose Plan' : 'Register / Login to Choose'}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Success Stories & First 10 Couples */}
      <section className="px-4 py-8 bg-white/80 border-y border-pink-100">
        <div className="max-w-6xl mx-auto space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-extrabold flex items-center gap-2">
                <Heart className="w-5 h-5 text-[#ec0075]" />
                <span>Success Stories &amp; Grand Launch Offer</span>
              </h2>
              <p className="text-xs text-[#0c1f57]/70">
                We publish only genuine, consented couple stories.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('static-page', { staticSlug: 'stories' })}
              className="text-xs font-extrabold text-[#ec0075] hover:underline"
            >
              View Success Stories →
            </button>
          </div>
          <div className="bg-gradient-to-r from-[#fff8e1] via-[#fff2f8] to-[#eef4ff] rounded-3xl p-5 border border-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-amber-800">
                <Sparkles className="w-3.5 h-3.5" /> Grand Launch Celebration
              </span>
              <h3 className="text-base font-extrabold text-[#0c1f57]">
                First 10 Verified Married Couples Receive a 1g 22K Hallmarked Gold Coin Gift
              </h3>
              <p className="text-xs text-[#0c1f57]/75 leading-relaxed">
                <strong>Offer Terms:</strong> Valid until <strong>31 March 2027</strong> for the first 10 verified couples who meet and marry through Sweet Souls Matrimony. Gift: <strong>1 gram 22K Gold Coin</strong> (worth approx. ₹7,500–₹8,500 depending on market rate). <strong>How to Claim:</strong> Both partners must hold verified accounts, email wedding/marriage registration proof within 60 days of marriage to <span className="font-bold">sweetsoulsmatrimony69@gmail.com</span> or via Customer Support, and consent to verification.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('auth')}
              className="px-5 py-2.5 rounded-full bg-sweet-btn text-white text-xs font-extrabold shrink-0"
            >
              Register Now
            </button>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="px-4 py-10 max-w-4xl mx-auto w-full space-y-4">
        <h2 className="text-2xl font-extrabold text-center">Frequently Asked Questions</h2>
        <div className="space-y-2.5">
          {FAQS.map((item, idx) => (
            <div key={idx} className="bg-white rounded-2xl border border-pink-100 overflow-hidden shadow-2xs">
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left text-xs sm:text-sm font-extrabold"
              >
                <span>{item.q}</span>
                <ChevronDown className={`w-4 h-4 shrink-0 transition ${openFaq === idx ? 'rotate-180 text-[#ec0075]' : ''}`} />
              </button>
              {openFaq === idx && (
                <div className="px-4 pb-3.5 text-xs text-[#0c1f57]/80 leading-relaxed border-t border-pink-50 pt-2.5">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Footer with Full Contact, Address, & Legal Links */}
      <footer className="bg-[#0c1f57] text-white px-4 py-8 mt-auto">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
          <div className="space-y-2">
            <h3 className="text-sm font-extrabold">Sweet Souls Matrimony</h3>
            <p className="text-white/80 leading-relaxed">
              Trusted 24x7 online matrimony service for verified 18+ individuals and families across Andhra Pradesh, Telangana, India &amp; NRI communities.
            </p>
            <p className="flex items-start gap-1.5 text-white/85">
              <MapPin className="w-4 h-4 text-pink-400 shrink-0 mt-0.5" />
              <span>{address}</span>
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-extrabold">24x7 Support &amp; Grievance Contact</h3>
            <p className="flex items-center gap-2 text-white/90">
              <Phone className="w-4 h-4 text-pink-400 shrink-0" />
              <a href={`tel:${phoneRaw}`} className="hover:underline font-bold">{phoneDisplay}</a>
            </p>
            <p className="flex items-center gap-2 text-white/90">
              <Mail className="w-4 h-4 text-pink-400 shrink-0" />
              <a href={`mailto:${supportEmail}`} className="hover:underline font-bold">{supportEmail}</a>
            </p>
            <a
              href={`https://wa.me/91${phoneRaw.slice(-10)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-600 text-white font-bold mt-1"
            >
              <MessageCircle className="w-3.5 h-3.5" /> Chat on WhatsApp
            </a>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-extrabold">Important Links</h3>
            <div className="grid grid-cols-2 gap-1.5 text-white/85 font-semibold">
              <button type="button" onClick={() => navigate('static-page', { staticSlug: 'about' })} className="text-left hover:text-pink-300">About Us</button>
              <button type="button" onClick={() => navigate('subscriptions')} className="text-left hover:text-pink-300">Membership Plans</button>
              <button type="button" onClick={() => navigate('static-page', { staticSlug: 'privacy' })} className="text-left hover:text-pink-300">Privacy Policy</button>
              <button type="button" onClick={() => navigate('static-page', { staticSlug: 'terms' })} className="text-left hover:text-pink-300">Terms of Service</button>
              <button type="button" onClick={() => navigate('static-page', { staticSlug: 'refund' })} className="text-left hover:text-pink-300">Refund Policy</button>
              <button type="button" onClick={() => navigate('static-page', { staticSlug: 'stories' })} className="text-left hover:text-pink-300">Success Stories</button>
            </div>
          </div>
        </div>
        <div className="max-w-6xl mx-auto border-t border-white/15 mt-6 pt-4 text-center text-[11px] text-white/70">
          © {new Date().getFullYear()} Sweet Souls Matrimony Services (Hyderabad, Telangana – 500001). Strictly for 18+ genuine matrimonial matchmaking.
        </div>
      </footer>

      {/* Visible Floating WhatsApp Button */}
      <a
        href={`https://wa.me/91${phoneRaw.slice(-10)}?text=${encodeURIComponent('Hello Sweet Souls Matrimony, I need assistance.')}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-xl border border-white/30 transition"
      >
        <MessageCircle className="w-4 h-4" />
        <span>WhatsApp</span>
      </a>
    </div>
  );
};
