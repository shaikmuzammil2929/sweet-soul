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
  const { plans, currentPlan, upgradePlan, navigate, showToast, sections, onboarding } = useApp();
  const [selectedPlan, setSelectedPlan] = useState<PlanTier>('gold');
  const [agreed, setAgreed] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [receipt, setReceipt] = useState<{
    plan: PlanTier;
    orderId: string;
    paymentId: string;
    amount: number;
  } | null>(null);

  const sec = sections.subscriptions_page?.fields || {};
  const chosen = plans.find((p) => p.id === selectedPlan) || plans[2];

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

    setProcessing(true);
    try {
      const order = await api.createRazorpayOrder({
        planId: selectedPlan,
        memberId: 'SS1245689',
        memberName: onboarding.fullName || 'Anjali',
      });

      if (!window.Razorpay) {
        throw new Error('Razorpay Checkout script not loaded');
      }

      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: 'Sweet Souls Matrimony',
        description: `${order.planName} Plan (${chosen.validityLabel})`,
        order_id: order.orderId,
        prefill: {
          name: onboarding.fullName || 'Anjali',
          email: 'anjali@sweetsouls.in',
          contact: '9840123456',
        },
        theme: { color: '#ec0075' },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verifyRes = await api.verifyRazorpayPayment({
              ...response,
              method: 'UPI',
            });
            if (verifyRes.verified) {
              upgradePlan(selectedPlan, 'UPI');
              setReceipt({
                plan: selectedPlan,
                orderId: response.razorpay_order_id,
                paymentId: response.razorpay_payment_id,
                amount: chosen.price,
              });
            } else {
              showToast('Payment signature verification failed');
            }
          } catch (err: any) {
            showToast(err.message || 'Payment verification failed');
          } finally {
            setProcessing(false);
          }
        },
        modal: {
          ondismiss: () => {
            setProcessing(false);
            showToast('Payment cancelled');
          },
        },
      });

      rzp.on('payment.failed', (resp: any) => {
        setProcessing(false);
        showToast(resp?.error?.description || 'Payment failed');
      });

      rzp.open();
    } catch (err: any) {
      setProcessing(false);
      showToast(err.message || 'Unable to start Razorpay checkout');
    }
  };

  return (
    <div className="flex flex-col min-h-[100dvh] sm:min-h-[780px] bg-sweet-canvas">
      <BrandHeader leftAction="back" />

      <div className="flex-1 px-4 pb-24 space-y-4 overflow-y-auto">
        <div className="text-center">
          <div className="inline-flex items-center justify-center gap-2">
            <Crown className="w-6 h-6 text-amber-400 fill-amber-400" />
            <h1 className="text-[22px] font-extrabold text-[#0c1f57]">
              {sec.pageTitle || 'Subscription Plans'}
            </h1>
          </div>
          <h2 className="text-[17px] font-extrabold text-[#0c1f57] mt-1">
            {sec.heading || 'Choose a Plan that Suits You'}
          </h2>
          <p className="text-xs font-medium text-[#0c1f57]/75 mt-0.5">
            {sec.subtitle || 'Unlock more features and find your perfect match faster.'}
          </p>
        </div>

        {/* Plan Cards */}
        <div className="space-y-3">
          {plans
            .filter((p) => p.active)
            .map((plan) => {
              const isSelected = selectedPlan === plan.id;
              return (
                <div
                  key={plan.id}
                  onClick={() => setSelectedPlan(plan.id)}
                  className={`relative bg-white rounded-[22px] p-3.5 flex items-center gap-3 cursor-pointer transition ${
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
                      {currentPlan === plan.id && (
                        <span className="bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-md">
                          Current
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] font-medium text-[#0c1f57]/75 mt-0.5 leading-snug">
                      {plan.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 pl-2 border-l border-slate-200/80 shrink-0">
                    <div className="text-right">
                      <div className="text-[15px] font-extrabold text-[#0c1f57] leading-tight">
                        ₹{plan.price.toLocaleString('en-IN')}
                        {plan.price > 0 && ' /'}
                      </div>
                      {plan.price > 0 && (
                        <div className="text-[11px] font-bold text-[#0c1f57]/80">
                          {plan.validityLabel}
                        </div>
                      )}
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

        {/* Primary CTA */}
        <button
          disabled={processing}
          onClick={handleContinue}
          className="w-full bg-sweet-btn text-white font-bold text-base py-3.5 rounded-full shadow-lg shadow-pink-500/30 flex items-center justify-center gap-2 active:scale-[0.98] transition disabled:opacity-70"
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
          <span>Secured by Razorpay (Test Mode)</span>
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
