import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  CreditCard,
  Crown,
  Edit3,
  Gem,
  Heart,
  Landmark,
  Loader2,
  Lock,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  User,
  Wallet,
} from 'lucide-react';
import { BrandHeader } from '../components/BrandHeader';
import { useApp } from '../context/AppContext';
import { PHOTOS } from '../data/mockData';
import { api } from '../services/api';
import { PaymentRecord } from '../types/matrimony';

declare global {
  interface Window {
    Razorpay: any;
  }
}

export const CheckoutScreen: React.FC = () => {
  const {
    plans,
    checkoutPlanId,
    checkoutDurationMonths,
    currentUser,
    onboarding,
    upgradePlan,
    refreshCurrentUser,
    navigate,
    showToast,
  } = useApp();

  const plan = plans.find((p) => p.id === checkoutPlanId) || plans.find((p) => p.id === 'gold') || plans[0];
  const [method, setMethod] = useState<PaymentRecord['method']>('UPI');
  const [selectedTile, setSelectedTile] = useState<string>('upi');
  const [editingBilling, setEditingBilling] = useState(false);
  const [billingName, setBillingName] = useState(currentUser?.fullName || onboarding.fullName || 'Sweet Souls Member');
  const [billingEmail, setBillingEmail] = useState(currentUser?.email || onboarding.email || 'member@sweetsouls.in');
  const [billingPhone, setBillingPhone] = useState(currentUser?.phone || onboarding.phone || '9840123456');
  const [agreed, setAgreed] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'failed'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [receipt, setReceipt] = useState<{
    orderId: string;
    paymentId: string;
    amount: number;
    planName: string;
  } | null>(null);

  const basePrice =
    plan.id === 'free'
      ? 0
      : Number(plan.durationPrices?.[String(checkoutDurationMonths)] ?? plan.price ?? 0);
  const durationLabel =
    plan.id === 'free'
      ? '7 Days'
      : checkoutDurationMonths === 1
      ? '1 Month'
      : `${checkoutDurationMonths} Months`;
  const gstAmount = Math.round(basePrice * 0.18);
  const totalPayable = basePrice + gstAmount;

  const accountName = billingName || currentUser?.fullName || onboarding.fullName || 'Sweet Souls Member';
  const accountId = currentUser?.memberId || 'SSM000001';
  const accountEmail = billingEmail || currentUser?.email || onboarding.email || 'member@sweetsouls.in';
  const accountPhone = billingPhone || currentUser?.phone || onboarding.phone || '9840123456';

  // Background pre-warm Razorpay order/payment-link so clicking Proceed to Pay opens instantly
  const isAppEnv = typeof window !== 'undefined' && (window.location.search.includes('app=1') || Boolean((window as any).ReactNativeWebView));
  const prefetchedOrderRef = useRef<{ key: string; order: any } | null>(null);
  useEffect(() => {
    if (!plan?.id || plan.id === 'free') return;
    const cacheKey = `${plan.id}:${checkoutDurationMonths}:${accountId}:${isAppEnv ? 'app' : 'web'}`;
    if (prefetchedOrderRef.current?.key === cacheKey) return;
    let cancelled = false;
    api
      .createRazorpayOrder({
        planId: plan.id,
        durationMonths: checkoutDurationMonths,
        memberId: accountId,
        memberName: accountName,
        email: accountEmail,
        phone: accountPhone,
        hosted: isAppEnv,
      })
      .then((order) => {
        if (!cancelled) prefetchedOrderRef.current = { key: cacheKey, order };
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [plan?.id, checkoutDurationMonths, accountId, accountName, accountEmail, accountPhone, isAppEnv]);

  const handlePayNow = async () => {
    if (processing) return; // Prevent duplicate payment submission
    if (!agreed) {
      showToast('Please accept Terms & Conditions before proceeding');
      return;
    }

    setProcessing(true);
    setErrorMsg('');
    try {
      const cacheKey = `${plan.id}:${checkoutDurationMonths}:${accountId}:${isAppEnv ? 'app' : 'web'}`;
      const cached = prefetchedOrderRef.current?.key === cacheKey ? prefetchedOrderRef.current.order : null;
      const order =
        cached ||
        (await api.createRazorpayOrder({
          planId: plan.id,
          durationMonths: checkoutDurationMonths,
          memberId: accountId,
          memberName: accountName,
          email: accountEmail,
          phone: accountPhone,
          hosted: isAppEnv,
        }));
      prefetchedOrderRef.current = null;

      // Inside Android WebView app, navigate directly to Razorpay Hosted Payment Link (avoids checkout.js spinner hang)
      if (order.paymentLinkUrl) {
        window.location.href = order.paymentLinkUrl;
        return;
      }

      if (!window.Razorpay) {
        await new Promise<void>((resolve, reject) => {
          const s = document.createElement('script');
          s.src = 'https://checkout.razorpay.com/v1/checkout.js';
          s.onload = () => resolve();
          s.onerror = () => reject(new Error('Razorpay Checkout script failed to load.'));
          document.head.appendChild(s);
        });
      }

      const isApp = typeof window !== 'undefined' && (window.location.search.includes('app=1') || Boolean((window as any).ReactNativeWebView));
      const isUpiPreferred = ['upi', 'gpay', 'phonepe', 'paytm'].includes(selectedTile);
      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: 'Sweet Souls Matrimony',
        description: `${plan.name} (${durationLabel})`,
        order_id: order.orderId,
        ...(isApp
          ? {
              redirect: true,
              callback_url: 'https://sweetsoulsmatrimony.in/api/payments/callback',
            }
          : {}),
        prefill: {
          name: accountName,
          email: accountEmail,
          contact: accountPhone,
        },
        ...(isUpiPreferred
          ? {
              config: {
                display: {
                  blocks: {
                    upi: {
                      name: 'Pay via UPI ID / QR Code',
                      instruments: [{ method: 'upi', flows: ['collect', 'qr'] }],
                    },
                  },
                  sequence: ['block.upi'],
                  preferences: { show_default_blocks: true },
                },
              },
            }
          : {}),
        modal: {
          ondismiss: () => setProcessing(false),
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
              method,
            });
            if (verifyRes.verified) {
              upgradePlan(plan.id, method);
              await refreshCurrentUser();
              setReceipt({
                orderId: response.razorpay_order_id,
                paymentId: response.razorpay_payment_id,
                amount: totalPayable,
                planName: plan.name,
              });
              setStatus('success');
            } else {
              setErrorMsg('Backend payment signature verification failed.');
              setStatus('failed');
            }
          } catch (err: any) {
            setErrorMsg(err.message || 'Payment verification failed');
            setStatus('failed');
          } finally {
            setProcessing(false);
          }
        },
      });

      rzp.on('payment.failed', (resp: any) => {
        setProcessing(false);
        setErrorMsg(resp?.error?.description || 'Payment failed at gateway');
        setStatus('failed');
      });

      rzp.open();
      // Reset button spinner once Razorpay modal is handed off so WebView back/UPI switch never leaves button stuck
      setTimeout(() => setProcessing(false), 1200);
    } catch (err: any) {
      setProcessing(false);
      setErrorMsg(err.message || 'Unable to initiate payment');
      setStatus('failed');
    }
  };

  if (status === 'success' && receipt) {
    return (
      <div className="flex flex-col min-h-[100dvh] sm:min-h-[780px] bg-white">
        <BrandHeader leftAction="back" />
        <div className="flex-1 px-5 py-8 flex flex-col items-center justify-center text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h1 className="text-xl font-extrabold text-[#0c1f57]">Payment Verified &amp; Activated!</h1>
          <p className="text-xs font-medium text-[#0c1f57]/70 max-w-xs">
            Your <span className="font-extrabold text-[#ec0075]">{receipt.planName}</span> subscription is now active.
          </p>
          <div className="w-full bg-slate-50 rounded-2xl p-4 border border-slate-200 text-left text-xs space-y-2">
            <div className="flex justify-between"><span className="text-slate-500">Order ID</span><span className="font-mono font-bold text-[#0c1f57]">{receipt.orderId}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Transaction ID</span><span className="font-mono font-bold text-[#0c1f57]">{receipt.paymentId}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Plan</span><span className="font-extrabold text-[#0c1f57]">{receipt.planName} ({durationLabel})</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Payment Method</span><span className="font-bold text-[#0c1f57]">{method}</span></div>
            <div className="flex justify-between pt-2 border-t border-slate-200"><span className="font-bold text-[#0c1f57]">Total Paid</span><span className="font-extrabold text-emerald-700">₹{receipt.amount.toLocaleString('en-IN')}</span></div>
          </div>
          <button
            type="button"
            onClick={() => navigate('home')}
            className="w-full bg-sweet-btn text-white font-bold text-sm py-3.5 rounded-full shadow-lg"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (status === 'failed') {
    return (
      <div className="flex flex-col min-h-[100dvh] sm:min-h-[780px] bg-white">
        <BrandHeader leftAction="back" />
        <div className="flex-1 px-5 py-8 flex flex-col items-center justify-center text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-200">
            <AlertCircle className="w-9 h-9" />
          </div>
          <h1 className="text-xl font-extrabold text-[#0c1f57]">Payment Failed</h1>
          <p className="text-xs font-medium text-rose-600 max-w-xs">{errorMsg || 'Transaction could not be completed.'}</p>
          <button
            type="button"
            onClick={() => setStatus('idle')}
            className="w-full bg-sweet-btn text-white font-bold text-sm py-3.5 rounded-full shadow-lg"
          >
            Retry Checkout
          </button>
        </div>
      </div>
    );
  }

  const paymentTiles: { id: string; label: string; sub?: string; backendMethod: PaymentRecord['method']; icon: React.FC<{ className?: string }> }[] = [
    { id: 'upi', label: 'UPI / QR Payment', backendMethod: 'UPI', icon: Smartphone },
    { id: 'gpay', label: 'Google Pay', backendMethod: 'UPI', icon: Smartphone },
    { id: 'phonepe', label: 'PhonePe', backendMethod: 'UPI', icon: Smartphone },
    { id: 'paytm', label: 'Paytm', backendMethod: 'Wallet', icon: Wallet },
    { id: 'card', label: 'Credit / Debit Card', backendMethod: 'Card', icon: CreditCard },
    { id: 'netbanking', label: 'Net Banking', backendMethod: 'Net Banking', icon: Landmark },
    { id: 'wallet', label: 'Wallets', backendMethod: 'Wallet', icon: Wallet },
    { id: 'razorpay', label: 'Razorpay Express', backendMethod: 'Card', icon: ShieldCheck },
  ];

  return (
    <div className="flex flex-col min-h-[100dvh] sm:min-h-[780px] bg-gradient-to-b from-[#fdf2f8] via-[#fff7fb] to-[#fce7f3]">
      <BrandHeader leftAction="back" />

      {/* Royal Purple-Pink Romantic Checkout Hero Banner */}
      <div className="relative bg-gradient-to-r from-[#4a1260] via-[#9c126b] to-[#d92684] text-white px-5 lg:px-10 py-5 lg:py-6 overflow-hidden shadow-md">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center shrink-0">
              <ShoppingCart className="w-6 h-6 text-amber-200" />
            </div>
            <div>
              <h1 className="text-2xl lg:text-3xl font-serif-brand font-bold tracking-wide">Checkout</h1>
              <p className="text-xs lg:text-sm text-pink-100 font-medium">
                Complete Your {plan.name} Membership
              </p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-3">
            <div className="text-right">
              <p className="font-serif-brand italic text-lg text-pink-100 leading-tight">Together</p>
              <p className="font-serif-brand italic text-lg text-amber-200 leading-tight flex items-center justify-end gap-1">
                Forever <Heart className="w-4 h-4 fill-pink-300 text-pink-300" />
              </p>
            </div>
            <img
              src={PHOTOS.ananya}
              alt="Together Forever"
              className="w-16 h-16 rounded-2xl object-cover object-top border-2 border-amber-200/70 shadow-lg"
            />
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-200 via-pink-200 to-amber-200 opacity-80" />
      </div>

      <main className="flex-1 px-4 lg:px-8 py-6 pb-24 lg:pb-10 overflow-y-auto max-w-5xl w-full mx-auto space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT COLUMN: Billing Details + Payment Methods + Security Badges */}
          <div className="lg:col-span-7 space-y-4">
            {/* 1. Billing Details */}
            <div className="bg-white rounded-3xl p-4 lg:p-5 shadow-sm border border-pink-100 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-full bg-sweet-btn text-white text-xs font-extrabold flex items-center justify-center shadow">
                    1
                  </span>
                  <div>
                    <h2 className="text-sm lg:text-base font-extrabold text-[#0c1f57]">Billing Details</h2>
                    <p className="text-[11px] text-[#0c1f57]/60">Please confirm your details</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingBilling((v) => !v)}
                  className="px-3 py-1 rounded-full border border-pink-200 text-[#ec0075] text-[11px] font-bold flex items-center gap-1 hover:bg-pink-50"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>{editingBilling ? 'Done' : 'Edit'}</span>
                </button>
              </div>

              {editingBilling ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-pink-50/40 p-3 rounded-2xl border border-pink-100 text-xs">
                  <input
                    value={billingName}
                    onChange={(e) => setBillingName(e.target.value)}
                    placeholder="Full Name"
                    className="px-3 py-2 rounded-xl border border-pink-200 bg-white font-semibold text-[#0c1f57]"
                  />
                  <input
                    value={billingPhone}
                    onChange={(e) => setBillingPhone(e.target.value)}
                    placeholder="Mobile Number"
                    className="px-3 py-2 rounded-xl border border-pink-200 bg-white font-semibold text-[#0c1f57]"
                  />
                  <input
                    value={billingEmail}
                    onChange={(e) => setBillingEmail(e.target.value)}
                    placeholder="Email Address"
                    className="sm:col-span-2 px-3 py-2 rounded-xl border border-pink-200 bg-white font-semibold text-[#0c1f57]"
                  />
                </div>
              ) : (
                <div className="bg-gradient-to-r from-[#fdf2f8] to-[#fce7f3]/70 rounded-2xl p-3.5 border border-pink-100 flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-pink-200/70 text-[#9c126b] flex items-center justify-center shrink-0">
                    {currentUser?.avatarUrl ? (
                      <img src={currentUser.avatarUrl} alt={accountName} className="w-full h-full rounded-full object-cover" />
                    ) : (
                      <User className="w-5 h-5" />
                    )}
                  </div>
                  <div className="min-w-0 text-xs space-y-0.5">
                    <div className="font-extrabold text-[#0c1f57] text-sm truncate">{accountName}</div>
                    <div className="text-[#0c1f57]/75 truncate">{accountEmail}</div>
                    <div className="text-[#0c1f57]/75 font-semibold">{accountPhone} • ID: {accountId}</div>
                  </div>
                </div>
              )}
            </div>

            {/* 2. Choose Payment Method */}
            <div className="bg-white rounded-3xl p-4 lg:p-5 shadow-sm border border-pink-100 space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-full bg-sweet-btn text-white text-xs font-extrabold flex items-center justify-center shadow">
                  2
                </span>
                <div>
                  <h2 className="text-sm lg:text-base font-extrabold text-[#0c1f57]">Choose Payment Method</h2>
                  <p className="text-[11px] text-[#0c1f57]/60">Select your preferred payment option</p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {paymentTiles.map((tile) => {
                  const Icon = tile.icon;
                  const active = selectedTile === tile.id;
                  return (
                    <button
                      key={tile.id}
                      type="button"
                      onClick={() => {
                        setSelectedTile(tile.id);
                        setMethod(tile.backendMethod);
                      }}
                      className={`relative p-3 rounded-2xl border text-center flex flex-col items-center justify-center gap-1.5 transition ${
                        active
                          ? 'border-2 border-[#ec0075] bg-pink-50/40 shadow-xs'
                          : 'border-slate-200 bg-white hover:border-pink-200'
                      }`}
                    >
                      {active && (
                        <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#ec0075] text-white flex items-center justify-center">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </span>
                      )}
                      <Icon className={`w-5 h-5 ${active ? 'text-[#ec0075]' : 'text-[#0a4bb5]'}`} />
                      <span className="text-[11px] font-bold text-[#0c1f57] leading-tight">
                        {tile.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Security Trust Badges */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bg-gradient-to-r from-[#fdf2f8] to-white rounded-2xl p-3 border border-pink-100 flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-purple-600 text-white flex items-center justify-center shrink-0">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-extrabold text-[#0c1f57]">Your Payment is 100% Secure</p>
                  <p className="text-[10px] text-slate-500">Industry-standard 256-bit SSL encryption</p>
                </div>
              </div>
              <div className="bg-white rounded-2xl p-3 border border-pink-100 flex items-center justify-around text-[10px] font-bold text-[#0c1f57]">
                <span className="flex items-center gap-1"><ShieldCheck className="w-4 h-4 text-blue-600" /> SSL Encrypted</span>
                <span className="flex items-center gap-1"><CheckCircle2 className="w-4 h-4 text-emerald-600" /> Trusted</span>
                <span className="flex items-center gap-1"><Award className="w-4 h-4 text-amber-500" /> 100% Safe</span>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Order Summary */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-3xl shadow-md border border-pink-100 overflow-hidden">
              <div className="bg-gradient-to-r from-[#4a1260] via-[#8b146a] to-[#c41c78] px-5 py-3.5 text-white flex items-center gap-2">
                <Crown className="w-4 h-4 text-amber-300 fill-amber-300" />
                <h2 className="text-sm lg:text-base font-extrabold">Order Summary</h2>
              </div>

              <div className="p-5 space-y-4">
                <div className="flex items-start justify-between gap-2 pb-3 border-b border-pink-100">
                  <div className="flex items-start gap-2.5">
                    <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
                      <Gem className="w-5 h-5 text-amber-500 fill-amber-300" />
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-[#0c1f57]">{plan.name}</h3>
                      <p className="text-[11px] text-slate-500 leading-snug">{plan.description}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-lg font-extrabold text-[#ec0075]">₹{basePrice.toLocaleString('en-IN')}</div>
                    <div className="text-[10px] font-semibold text-slate-500">/ {durationLabel}</div>
                  </div>
                </div>

                {/* Benefits */}
                <div className="space-y-2 text-xs">
                  {(plan.benefits || []).slice(0, 4).map((b: string) => (
                    <div key={b} className="flex items-center gap-2 text-[#0c1f57]/85 font-semibold">
                      <span className="w-4 h-4 rounded-full bg-[#ec0075] text-white flex items-center justify-center shrink-0">
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </span>
                      <span>{b}</span>
                    </div>
                  ))}
                </div>

                {/* Price Breakdown */}
                <div className="space-y-1.5 pt-3 border-t border-pink-100 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Subtotal</span>
                    <span className="font-bold text-[#0c1f57]">₹{basePrice.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">GST (18%)</span>
                    <span className="font-bold text-[#0c1f57]">₹{gstAmount.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between items-center pt-2.5 border-t border-pink-100">
                    <span className="text-sm font-extrabold text-[#0c1f57]">Total Amount</span>
                    <span className="text-xl font-black text-[#ec0075]">₹{totalPayable.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                {/* Terms */}
                <label className="flex items-start gap-2 text-[11px] text-[#0c1f57]/75 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    className="mt-0.5 accent-[#ec0075]"
                  />
                  <span>
                    I agree to the{' '}
                    <button type="button" onClick={() => navigate('static-page', { staticSlug: 'terms' })} className="text-[#0a4bb5] underline font-bold">
                      Terms &amp; Conditions
                    </button>{' '}
                    and authorize Razorpay payment verification.
                  </span>
                </label>

                {/* Proceed to Pay CTA */}
                <button
                  type="button"
                  disabled={processing}
                  onClick={handlePayNow}
                  className="w-full bg-gradient-to-r from-[#ec0075] via-[#c41c78] to-[#7c1d6f] hover:opacity-95 text-white font-extrabold text-sm py-3.5 rounded-full shadow-lg shadow-pink-500/30 flex items-center justify-center gap-2 disabled:opacity-70 transition"
                >
                  {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
                  <span>{processing ? 'Processing Payment...' : 'Proceed to Pay'}</span>
                  {!processing && <ArrowRight className="w-4 h-4" />}
                </button>

                <p className="text-center text-[10px] font-semibold text-slate-500 flex items-center justify-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />
                  Your information is safe with us
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Tagline */}
        <div className="flex items-center justify-center gap-3 pt-2 text-[#9c126b] font-serif-brand italic text-sm">
          <span className="h-px w-12 bg-pink-300" />
          <Heart className="w-3.5 h-3.5 text-[#ec0075]" />
          <span>Because Your Happiness Matters</span>
          <Heart className="w-3.5 h-3.5 text-[#ec0075]" />
          <span className="h-px w-12 bg-pink-300" />
        </div>
      </main>
    </div>
  );
};
