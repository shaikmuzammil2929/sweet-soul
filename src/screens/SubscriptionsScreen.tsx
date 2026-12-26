import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Crown,
  Gem,
  Leaf,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { BrandHeader } from '../components/BrandHeader';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { PlanTier } from '../types/matrimony';

declare global {
  interface Window {
    Razorpay: any;
  }
}

export const SubscriptionsScreen: React.FC = () => {
  const { plans, currentPlan, isAuthenticated, upgradePlan, navigate, openCheckout, showToast, sections } = useApp();
  const [selectedPlan, setSelectedPlan] = useState<PlanTier>('gold');
  const [durationMonths, setDurationMonths] = useState<1 | 3 | 6>(3);
  const [agreed, setAgreed] = useState(false);
  const [processing] = useState(false);
  const [receipt, setReceipt] = useState<{
    plan: PlanTier;
    orderId: string;
    paymentId: string;
    amount: number;
  } | null>(null);

  const sec = sections.subscriptions_page?.fields || {};
  const chosen = plans.find((p) => p.id === selectedPlan) || plans[2] || plans[0];
  const getPlanPrice = (plan: any) => {
    if (plan.id === 'free') return 0;
    const dp = plan.durationPrices?.[String(durationMonths)];
    return dp !== undefined ? Number(dp) : Number(plan.price || 0);
  };

  const renderPlanIcon = (id: PlanTier) => {
    if (id === 'free') {
      return (
        <div className="w-11 h-11 rounded-2xl bg-sky-50 flex items-center justify-center shrink-0">
          <Leaf className="w-6 h-6 text-sky-500 fill-sky-400" />
        </div>
      );
    }
    if (id === 'silver') {
      return (
        <div className="w-11 h-11 rounded-2xl bg-slate-100 flex items-center justify-center shrink-0">
          <Award className="w-6 h-6 text-slate-500" />
        </div>
      );
    }
    if (id === 'gold') {
      return (
        <div className="w-11 h-11 rounded-2xl bg-amber-50 flex items-center justify-center shrink-0">
          <Crown className="w-7 h-7 text-amber-400 fill-amber-400" />
        </div>
      );
    }
    return (
      <div className="w-11 h-11 rounded-2xl bg-purple-50 flex items-center justify-center shrink-0">
        <Gem className="w-6 h-6 text-purple-600 fill-purple-400" />
      </div>
    );
  };

  const handleContinue = async () => {
    if (!agreed) {
      showToast('Please agree to the Subscription Terms & Conditions');
      return;
    }
    if (selectedPlan === 'free') {
      upgradePlan('free', 'UPI');
      navigate('home');
      return;
    }
    openCheckout(selectedPlan, durationMonths);
  };

  return (
    <div className="flex flex-col min-h-[100dvh] sm:min-h-[780px] bg-sweet-canvas">
      <BrandHeader leftAction="back" />

      <div className="flex-1 px-4 lg:px-8 pb-24 space-y-4 overflow-y-auto">
        <div className="text-center pt-1">
          <div className="inline-flex items-center justify-center gap-2">
            <Crown className="w-5 h-5 text-amber-400 fill-amber-400" />
            <h1 className="text-[20px] lg:text-2xl font-extrabold text-[#0c1f57]">
              {sec.pageTitle || 'Subscription Plans'}
            </h1>
          </div>
          <h2 className="text-[15px] font-extrabold text-[#0c1f57] mt-0.5">
            {sec.heading || 'Choose a Plan that Suits You'}
          </h2>
          <p className="text-[11px] lg:text-xs font-medium text-[#0c1f57]/75">
            {sec.subtitle || 'Unlock more features and find your perfect match faster.'}
          </p>

          {/* Duration Selector (1M / 3M / 6M) */}
          <div className="mt-3 inline-flex items-center gap-1.5 bg-white p-1.5 rounded-full border border-pink-200 shadow-xs">
            {([
              { m: 1 as const, label: '1 Month' },
              { m: 3 as const, label: '3 Months' },
              { m: 6 as const, label: '6 Months • Best Value' },
            ]).map((d) => (
              <button
                key={d.m}
                type="button"
                onClick={() => setDurationMonths(d.m)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition ${
                  durationMonths === d.m
                    ? 'bg-sweet-btn text-white shadow'
                    : 'text-[#0c1f57]/75 hover:bg-pink-50'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        {/* Plan Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {plans
            .filter((p) => p.active)
            .map((plan) => {
              const isSelected = selectedPlan === plan.id;
              return (
                <div
                  key={plan.id}
                  onClick={() => setSelectedPlan(plan.id)}
                  className={`relative bg-white rounded-[20px] p-3 flex items-center gap-3 cursor-pointer transition ${
                    isSelected
                      ? 'border-2 border-[#ec0075] shadow-[0_6px_20px_rgba(236,0,117,0.14)] bg-pink-50/20'
                      : 'border border-pink-100/80 shadow-sm'
                  }`}
                >
                  {renderPlanIcon(plan.id)}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-[16px] font-extrabold text-[#0c1f57]">{plan.name}</h3>
                      {plan.mostPopular && (
                        <span className="bg-[#ec0075] text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                          Most Popular
                        </span>
                      )}
                      {isAuthenticated && currentPlan === plan.id && (
                        <span className="bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-md">
                          Current
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] font-medium text-[#0c1f57]/75 mt-0.5 leading-snug">
                      {plan.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-50 text-[#0c1f57] border border-sky-200">
                        {Number(plan.limits?.profileViews || 0)} Profile Views
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        Number(plan.limits?.contactViews || 0) > 0
                          ? 'bg-amber-50 text-amber-800 border border-amber-200'
                          : 'bg-slate-100 text-slate-400'
                      }`}>
                        {Number(plan.limits?.contactViews || 0) >= 999
                          ? 'Unlimited Mobile Views'
                          : Number(plan.limits?.contactViews || 0) > 0
                          ? `${plan.limits.contactViews} Contact Views`
                          : 'Contact Views Locked'}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        plan.permissions?.personalChat ?? plan.limits?.chatAccess
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 text-slate-400'
                      }`}>
                        {plan.permissions?.personalChat ?? plan.limits?.chatAccess ? 'Chat Enabled' : 'Chat Locked'}
                      </span>
                      {(plan.permissions?.priorityVisibility ?? plan.limits?.profileHighlight) && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-pink-50 text-[#ec0075] border border-pink-200">
                          Priority Visibility
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pl-2 border-l border-slate-200/80 shrink-0">
                    <div className="text-right">
                      <div className="text-[15px] font-extrabold text-[#0c1f57] leading-tight">
                        ₹{getPlanPrice(plan).toLocaleString('en-IN')}
                        {getPlanPrice(plan) > 0 && ' /'}
                      </div>
                      <div className="text-[11px] font-bold text-[#0c1f57]/80">
                        {plan.id === 'free'
                          ? '7 Days'
                          : durationMonths === 1
                          ? '1 Month'
                          : `${durationMonths} Months`}
                      </div>
                    </div>

                    <div
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                        isSelected ? 'border-[#ec0075]' : 'border-[#0c1f57]/70'
                      }`}
                    >
                      {isSelected && <div className="w-3.5 h-3.5 rounded-full bg-[#ec0075]" />}
                    </div>
                  </div>
                </div>
              );
            })}
        </div>

        {/* Terms Checkbox */}
        <label className="flex items-center gap-2.5 px-1 cursor-pointer">
          <button
            type="button"
            onClick={() => setAgreed(!agreed)}
            className={`w-5 h-5 rounded-md flex items-center justify-center border transition shrink-0 ${
              agreed
                ? 'bg-[#ec0075] border-[#ec0075] text-white'
                : 'bg-white border-slate-300'
            }`}
          >
            {agreed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
          </button>
          <span className="text-xs font-semibold text-[#0c1f57]">
            I agree to the{' '}
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                navigate('static-page', { staticSlug: 'terms' });
              }}
              className="text-[#0a4bb5] underline font-bold"
            >
              {sec.termsLabel || 'Subscription Terms & Conditions'}
            </button>
          </span>
        </label>

        {/* Clear Pricing + GST Summary */}
        {selectedPlan !== 'free' && (
          <div className="bg-pink-50/80 border border-pink-100 rounded-2xl px-3.5 py-2 text-[11px] font-semibold text-[#0c1f57] flex flex-wrap items-center justify-between gap-2">
            <span>
              {chosen.name} ({durationMonths === 1 ? '1 Month' : `${durationMonths} Months`}):{' '}
              <strong>₹{getPlanPrice(chosen).toLocaleString('en-IN')}</strong> + 18% GST (₹
              {Math.round(getPlanPrice(chosen) * 0.18).toLocaleString('en-IN')})
            </span>
            <span className="font-extrabold text-[#ec0075]">
              Total: ₹{(getPlanPrice(chosen) + Math.round(getPlanPrice(chosen) * 0.18)).toLocaleString('en-IN')}
            </span>
          </div>
        )}

        {/* Primary CTA */}
        <button
          disabled={processing}
          onClick={handleContinue}
          className="w-full bg-sweet-btn text-white font-bold text-sm py-3 rounded-full shadow-lg shadow-pink-500/30 flex items-center justify-center gap-2 active:scale-[0.98] transition disabled:opacity-70"
        >
          {processing ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Opening Razorpay Checkout...</span>
            </>
          ) : (
            <>
              <span>
                {selectedPlan === 'free' ? 'Continue with Free' : `Upgrade to ${chosen.name}`}
              </span>
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>

        <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-[#0c1f57]/60">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Secured by Razorpay (256-bit Encrypted)</span>
        </div>
      </div>

      {/* Verified Payment Receipt Modal */}
      {receipt && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-3xl p-6 text-center space-y-3 shadow-2xl">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-extrabold text-[#0c1f57]">Payment Verified!</h3>
            <p className="text-xs text-[#0c1f57]/75">
              Your <span className="font-bold text-[#ec0075] uppercase">{receipt.plan}</span> plan is
              now active.
            </p>
            <div className="bg-slate-50 rounded-2xl p-3 text-left text-xs space-y-1.5 border border-slate-100">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Order ID:</span>
                <span className="font-bold text-[#0c1f57] truncate">{receipt.orderId}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Payment ID:</span>
                <span className="font-bold text-[#0c1f57] truncate">{receipt.paymentId}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Amount Paid:</span>
                <span className="font-bold text-emerald-600">
                  ₹{receipt.amount.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
            <button
              onClick={() => {
                setReceipt(null);
                navigate('home');
              }}
              className="w-full bg-sweet-btn text-white font-bold py-3 rounded-full shadow-md"
            >
              Back to Home
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
