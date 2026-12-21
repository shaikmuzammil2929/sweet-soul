import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, Coins, Gift, Sparkles, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';

export const AnnouncementBar: React.FC = () => {
  const { platformSettings, campaign, openCheckout, navigate } = useApp();
  const [dismissed, setDismissed] = useState(false);

  if (dismissed || !platformSettings?.announcement_bar_enabled) return null;

  const today = new Date().toISOString().slice(0, 10);
  const offerEnabled = platformSettings?.special_offer_enabled !== 0;
  const startDate = platformSettings?.special_offer_start_date || '';
  const endDate = platformSettings?.special_offer_end_date || '';
  const withinDates = (!startDate || today >= startDate) && (!endDate || today <= endDate);

  const showSpecialOffer = offerEnabled && withinDates;
  const offerTitle = platformSettings?.special_offer_title || 'NEW YEAR SPECIAL OFFER';
  const offerDesc =
    platformSettings?.special_offer_description ||
    platformSettings?.announcement_bar_text ||
    (campaign?.active
      ? `${campaign.title}: ${campaign.max_couples - (campaign.approved_couples || 0)} of ${campaign.max_couples} Gold Coins remaining!`
      : '');
  const offerPrice = platformSettings?.special_offer_price || '';
  const offerPlanId = platformSettings?.special_offer_plan_id || 'gold';

  if (!showSpecialOffer && !offerDesc) return null;

  return (
    <div className="w-full bg-gradient-to-r from-[#5a0836] via-[#b80d62] to-[#8a6100] text-white py-2 px-3 pr-9 flex flex-wrap items-center justify-center gap-2 sm:gap-3 relative z-30 shadow-md border-b border-amber-300/40">
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-300 to-yellow-500 text-[#4a0429] text-[10px] sm:text-[11px] font-black uppercase tracking-wider shadow-xs shrink-0">
        <Sparkles className="w-3 h-3" />
        {showSpecialOffer ? offerTitle : 'SPECIAL OFFER'}
      </span>

      <div className="text-[11px] sm:text-xs font-bold text-amber-50 text-center truncate max-w-full sm:max-w-xl">
        {offerDesc}
        {showSpecialOffer && offerPrice ? (
          <span className="ml-1.5 text-amber-300 font-extrabold">• Starting {offerPrice}</span>
        ) : null}
      </div>

      <button
        type="button"
        onClick={() => (showSpecialOffer ? openCheckout(offerPlanId, 3) : navigate('subscriptions'))}
        className="px-3 py-1 rounded-full bg-white text-[#880e4f] hover:bg-amber-100 text-[10px] sm:text-[11px] font-extrabold shadow-sm transition shrink-0"
      >
        View Offer →
      </button>

      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss announcement"
        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-white/20"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

export const GoldCoinPopup: React.FC = () => {
  const { campaign, isAuthenticated, currentUser, showToast, navigate } = useApp();
  const [open, setOpen] = useState(false);
  const [showClaimForm, setShowClaimForm] = useState(false);
  const [coupleNames, setCoupleNames] = useState('');
  const [partnerMemberId, setPartnerMemberId] = useState('');
  const [marriageDate, setMarriageDate] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!campaign?.active || !campaign?.show_popup) return;
    const seen = sessionStorage.getItem('ss_gold_coin_popup_seen');
    if (seen === '1') return;
    const t = setTimeout(() => {
      setOpen(true);
      sessionStorage.setItem('ss_gold_coin_popup_seen', '1');
    }, 5500);
    return () => clearTimeout(t);
  }, [campaign]);

  if (!open || !campaign?.active) return null;

  const remaining = Math.max(0, (campaign.max_couples || 10) - (campaign.approved_couples || 0));

  const handleClaimSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('Please log in first to submit your Gold Coin claim.');
      setOpen(false);
      navigate('auth');
      return;
    }
    setSubmitting(true);
    try {
      await api.submitCampaignClaim({ coupleNames, partnerMemberId, marriageDate, notes });
      setSubmitted(true);
      showToast('Gold Coin Welcome Gift claim submitted for admin review!');
    } catch (err: any) {
      showToast(err.message || 'Unable to submit claim');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0c1f57]/55 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-md rounded-[28px] bg-gradient-to-b from-[#fffdf7] via-white to-[#fff0f6] p-6 shadow-2xl border-2 border-amber-300/80 text-center overflow-hidden">
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close offer"
          className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-white shadow text-[#0c1f57] flex items-center justify-center hover:bg-pink-50"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-[10px] font-extrabold uppercase tracking-wider mb-3">
          <Sparkles className="w-3 h-3" /> {campaign.badge_text || 'Grand Launch Offer'}
        </div>

        <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-amber-300 via-amber-400 to-yellow-600 text-white flex items-center justify-center shadow-lg mb-3">
          <Coins className="w-8 h-8" />
        </div>

        <h2 className="text-lg font-extrabold text-[#0c1f57] leading-snug">
          {campaign.title || 'First 10 Couples – Gold Coin Welcome Gift'}
        </h2>
        <p className="text-xs text-[#0c1f57]/75 mt-2 leading-relaxed">
          {campaign.subtitle}
        </p>

        <div className="mt-3 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-pink-50 border border-pink-200 text-xs font-extrabold text-[#ec0075]">
          <Award className="w-4 h-4" />
          <span>{remaining} of {campaign.max_couples || 10} Gold Coins Remaining</span>
        </div>

        {submitted ? (
          <div className="mt-4 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center justify-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            Claim submitted! Our team will verify and contact you.
          </div>
        ) : showClaimForm ? (
          <form onSubmit={handleClaimSubmit} className="mt-4 space-y-2 text-left text-xs">
            <input
              required
              placeholder="Couple Names (e.g. Rajesh & Priya)"
              value={coupleNames}
              onChange={(e) => setCoupleNames(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                placeholder="Partner Member ID"
                value={partnerMemberId}
                onChange={(e) => setPartnerMemberId(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 font-semibold"
              />
              <input
                type="date"
                placeholder="Marriage Date"
                value={marriageDate}
                onChange={(e) => setMarriageDate(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 font-semibold"
              />
            </div>
            <input
              placeholder={`Your Member ID: ${currentUser?.memberId || 'Login required'}`}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold"
            />
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowClaimForm(false)}
                className="flex-1 py-2.5 rounded-full bg-slate-100 text-slate-700 font-bold"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 py-2.5 rounded-full bg-sweet-btn text-white font-bold shadow"
              >
                {submitting ? 'Submitting...' : 'Submit Claim'}
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-5 flex gap-2">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                navigate('subscriptions');
              }}
              className="flex-1 bg-sweet-btn text-white text-xs font-extrabold py-3 rounded-full shadow flex items-center justify-center gap-1.5"
            >
              <Gift className="w-4 h-4" /> Explore Plans
            </button>
            <button
              type="button"
              onClick={() => setShowClaimForm(true)}
              className="flex-1 bg-amber-100 text-amber-900 border border-amber-300 text-xs font-extrabold py-3 rounded-full hover:bg-amber-200 transition"
            >
              Claim Gold Coin
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
