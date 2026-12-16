import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Crown,
  Landmark,
  Loader2,
  Lock,
  ShieldCheck,
  Smartphone,
  Wallet,
} from 'lucide-react';
import { BrandHeader } from '../components/BrandHeader';
import { useApp } from '../context/AppContext';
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
    currentUser,
    onboarding,
    upgradePlan,
    refreshCurrentUser,
    navigate,
    showToast,
  } = useApp();

  const plan = plans.find((p) => p.id === checkoutPlanId) || plans.find((p) => p.id === 'gold') || plans[0];
  const [method, setMethod] = useState<PaymentRecord['method']>('UPI');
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

  const basePrice = plan.price;
  const gstAmount = Math.round(basePrice * 0.18);
  const totalPayable = basePrice + gstAmount;

  const accountName = currentUser?.fullName || onboarding.fullName || 'Sweet Souls Member';
  const accountId = currentUser?.memberId || 'SSM000001';
  const accountEmail = currentUser?.email || onboarding.email || 'member@sweetsouls.in';
  const accountPhone = currentUser?.phone || onboarding.phone || '9840123456';

  const handlePayNow = async () => {
    if (processing) return; // Prevent duplicate payment submission
    if (!agreed) {
      showToast('Please accept Terms & Conditions before proceeding');
      return;
    }

    setProcessing(true);
    setErrorMsg('');
    try {
      const order = await api.createRazorpayOrder({
        planId: plan.id,
        memberId: accountId,
        memberName: accountName,
      });

      if (!window.Razorpay) {
        throw new Error('Razorpay Checkout script not loaded. Please check your connection.');
      }

      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: 'Sweet Souls Matrimony',
        description: `${plan.name} (${plan.validityLabel})`,
        order_id: order.orderId,
        prefill: {
          name: accountName,
          email: accountEmail,
          contact: accountPhone,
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
        modal: {
          ondismiss: () => {
            setProcessing(false);
            showToast('Payment window closed');
          },
        },
      });

      rzp.on('payment.failed', (resp: any) => {
        setProcessing(false);
        setErrorMsg(resp?.error?.description || 'Payment failed at gateway');
        setStatus('failed');
      });

      rzp.open();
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
            <div className="flex justify-between"><span className="text-slate-500">Plan</span><span className="font-extrabold text-[#0c1f57]">{receipt.planName} ({plan.validityLabel})</span></div>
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

  return (
    <div className="flex flex-col min-h-[100dvh] sm:min-h-[780px] bg-white">
      <BrandHeader leftAction="back" />

      <main className="flex-1 px-4 lg:px-8 pb-24 space-y-4 overflow-y-auto max-w-3xl w-full mx-auto">
        <div className="flex items-center justify-between pt-1">
          <div>
            <h1 className="text-xl font-extrabold text-[#0c1f57]">Secure Checkout</h1>
            <p className="text-xs font-medium text-[#0c1f57]/65">Complete your {plan.name} membership upgrade</p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-extrabold flex items-center gap-1">
            <Crown className="w-3 h-3 text-amber-500 fill-amber-400" /> Premium
          </span>
        </div>

        {/* 1-3. Selected Plan Summary */}
        <div className="rounded-2xl p-4 border-2 border-amber-200 bg-gradient-to-br from-amber-50/50 via-white to-pink-50/40 space-y-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-[#0c1f57]">{plan.name}</h2>
              <p className="text-xs font-semibold text-[#ec0075]">{plan.validityLabel} Validity</p>
            </div>
            <div className="text-right">
              <div className="text-lg font-extrabold text-[#0c1f57]">₹{basePrice.toLocaleString('en-IN')}</div>
              <div className="text-[10px] font-semibold text-slate-500">+ 18% GST</div>
            </div>
          </div>
          <p className="text-xs text-[#0c1f57]/75">{plan.description}</p>
        </div>

        {/* 7. User Account Details */}
        <div className="rounded-2xl p-4 border border-slate-200 bg-slate-50/60 space-y-1.5 text-xs">
          <p className="font-extrabold text-[#0c1f57] uppercase tracking-wider text-[10px]">Account Details</p>
          <div className="flex justify-between"><span className="text-slate-500">Member Name</span><span className="font-bold text-[#0c1f57]">{accountName} ({accountId})</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Email</span><span className="font-bold text-[#0c1f57]">{accountEmail}</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Mobile</span><span className="font-bold text-[#0c1f57]">{accountPhone}</span></div>
        </div>

        {/* 8. Payment Method Selection */}
        <div className="space-y-2">
          <p className="text-xs font-extrabold text-[#0c1f57]">Select Payment Method</p>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { id: 'UPI', label: 'UPI / GPay / PhonePe', icon: Smartphone },
                { id: 'Card', label: 'Credit / Debit Card', icon: CreditCard },
                { id: 'Net Banking', label: 'Net Banking', icon: Landmark },
                { id: 'Wallet', label: 'Wallets', icon: Wallet },
              ] as const
            ).map((m) => {
              const Icon = m.icon;
              const active = method === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMethod(m.id)}
                  className={`p-3 rounded-2xl border text-left flex items-center gap-2 transition ${
                    active
                      ? 'border-[#ec0075] bg-pink-50/60 text-[#0c1f57] shadow-xs'
                      : 'border-slate-200 bg-white text-[#0c1f57]/80'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#ec0075]' : 'text-slate-400'}`} />
                  <span className="text-xs font-bold leading-tight">{m.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4-6 & 9. Payment Summary */}
        <div className="rounded-2xl p-4 border border-slate-200 bg-white space-y-2 text-xs shadow-xs">
          <p className="font-extrabold text-[#0c1f57] text-sm mb-1">Payment Summary</p>
          <div className="flex justify-between"><span className="text-slate-500">Plan Price ({plan.name})</span><span className="font-bold text-[#0c1f57]">₹{basePrice.toLocaleString('en-IN')}</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Applicable Taxes (18% GST)</span><span className="font-bold text-[#0c1f57]">₹{gstAmount.toLocaleString('en-IN')}</span></div>
          <div className="flex justify-between pt-2 border-t border-slate-200 text-sm">
            <span className="font-extrabold text-[#0c1f57]">Total Payable</span>
            <span className="font-extrabold text-[#ec0075]">₹{totalPayable.toLocaleString('en-IN')}</span>
          </div>
        </div>

        {/* 10. Terms & Conditions */}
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
              Subscription Terms &amp; Conditions
            </button>{' '}
            and authorize Razorpay Test Mode verification.
          </span>
        </label>

        {/* 11. Secure Payment Button */}
        <button
          type="button"
          disabled={processing}
          onClick={handlePayNow}
          className="w-full bg-sweet-btn text-white font-bold text-sm py-3.5 rounded-full shadow-lg shadow-pink-500/30 flex items-center justify-center gap-2 disabled:opacity-70"
        >
          {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
          <span>{processing ? 'Processing Payment...' : `Pay ₹${totalPayable.toLocaleString('en-IN')} Securely`}</span>
        </button>

        <p className="text-center text-[10px] font-semibold text-slate-500 flex items-center justify-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          256-bit Encrypted • Verified via Razorpay Backend Signature
        </p>
      </main>
    </div>
  );
};
