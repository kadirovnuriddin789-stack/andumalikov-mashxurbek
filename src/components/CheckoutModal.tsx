import React, { useEffect, useState } from 'react';
import { X, CheckCircle2, CalendarDays, CreditCard } from 'lucide-react';
import type { Course, DurationPlan, Enrollment, PaymentMethod, PaymentRecord } from '../types';
import { DURATION_PLANS } from '../data/courses';
import {
  addDays,
  calculatePlanPrice,
  formatDate,
  formatPrice,
  sanitizeDigitsOnly,
} from '../utils/format';
import { NumericPhoneInput } from './NumericPhoneInput';

interface CheckoutModalProps {
  course: Course | null;
  existingEnrollment: Enrollment | null;
  userPhone: string;
  onClose: () => void;
  onConfirmPurchase: (
    course: Course,
    plan: DurationPlan,
    method: PaymentMethod,
    amount: number,
  ) => PaymentRecord;
  onOpenCabinet: () => void;
}

const PAYMENT_METHODS: { id: PaymentMethod; label: string; subtitle: string }[] = [
  { id: 'payme', label: 'Payme', subtitle: 'Tezkor ilova orqali' },
  { id: 'click', label: 'Click', subtitle: 'Click Evolution' },
  { id: 'uzum', label: 'Uzum Bank', subtitle: 'Komissiyasiz toʻlov' },
  { id: 'card', label: 'Bank kartasi', subtitle: 'Uzcard / Humo' },
];

export function CheckoutModal({
  course,
  existingEnrollment,
  userPhone,
  onClose,
  onConfirmPurchase,
  onOpenCabinet,
}: CheckoutModalProps) {
  const [selectedPlanId, setSelectedPlanId] = useState<DurationPlan['id']>('1m');
  const [method, setMethod] = useState<PaymentMethod>('payme');
  const [payerNumber, setPayerNumber] = useState(userPhone);
  const [formError, setFormError] = useState('');
  const [receipt, setReceipt] = useState<PaymentRecord | null>(null);

  useEffect(() => {
    if (course) {
      setSelectedPlanId('1m');
      setMethod('payme');
      setPayerNumber(userPhone);
      setFormError('');
      setReceipt(null);
    }
  }, [course, userPhone]);

  useEffect(() => {
    if (!course) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [course, onClose]);

  if (!course) return null;

  const selectedPlan =
    DURATION_PLANS.find((p) => p.id === selectedPlanId) ?? DURATION_PLANS[0];
  const amount = calculatePlanPrice(course, selectedPlan);
  const isRenewal = Boolean(existingEnrollment);

  const now = new Date();
  const existingExpires = existingEnrollment ? new Date(existingEnrollment.expiresAt) : null;
  const startBase =
    existingExpires && existingExpires.getTime() > now.getTime() ? existingExpires : now;
  const previewExpiry = addDays(startBase, selectedPlan.days);

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const digits = sanitizeDigitsOnly(payerNumber);

    if (method === 'card' && digits.length !== 16) {
      setFormError('Bank karta raqami 16 ta raqamdan iborat boʻlishi kerak.');
      return;
    }
    if (method !== 'card' && (digits.length < 9 || digits.length > 15)) {
      setFormError('Toʻlov uchun telefon raqamingizni faqat raqamlarda kiriting (9–15 raqam).');
      return;
    }

    const createdReceipt = onConfirmPurchase(course, selectedPlan, method, amount);
    setReceipt(createdReceipt);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-[540px] overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="checkout-modal-title"
              className="font-display text-xl font-bold text-[#0F172A]"
            >
              {receipt
                ? 'Toʻlov muvaffaqiyatli yakunlandi'
                : isRenewal
                  ? 'Kurs muddatini uzaytirish'
                  : 'Kursni sotib olish'}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{course.title}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {receipt ? (
          <div className="mt-6 space-y-5">
            <div className="flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50/70 p-4 text-emerald-950">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
              <div className="text-sm">
                <p className="font-semibold">Kurs shaxsiy kabinetingizda ochildi.</p>
                <p className="mt-0.5 text-emerald-800">
                  Chek raqami:{' '}
                  <span className="font-mono font-medium tabular-nums">
                    {receipt.receiptNumber}
                  </span>
                </p>
              </div>
            </div>

            <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 text-sm">
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-slate-600">Tarif muddati</span>
                <span className="font-medium text-[#0F172A]">{receipt.planLabel}</span>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-slate-600">Toʻlangan summa</span>
                <span className="font-mono font-semibold tabular-nums text-[#0F172A]">
                  {formatPrice(receipt.amount)}
                </span>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-slate-600">Toʻlov turi</span>
                <span className="font-medium uppercase text-[#0F172A]">{receipt.method}</span>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-slate-600">Amal qilish tugash sanasi</span>
                <span className="font-mono font-semibold tabular-nums text-[#0B57D0]">
                  {formatDate(receipt.expiresAtAfter)}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenCabinet();
                }}
                className="flex h-11 flex-1 items-center justify-center rounded-lg bg-[#0B57D0] px-4 text-sm font-semibold text-white cursor-pointer hover:bg-[#0842A0]"
              >
                Shaxsiy kabinetga oʻtish
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-5 text-sm font-medium text-[#0F172A] cursor-pointer hover:bg-slate-50"
              >
                Yopish
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handlePay} className="mt-6 space-y-6">
            {/* Step 1: Plan selection */}
            <div className="space-y-2.5">
              <p className="text-sm font-semibold text-[#0F172A]">1. Obuna muddatini tanlang</p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {DURATION_PLANS.map((plan) => {
                  const planPrice = calculatePlanPrice(course, plan);
                  const active = plan.id === selectedPlanId;
                  return (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => setSelectedPlanId(plan.id)}
                      className={`rounded-lg border p-3.5 text-left cursor-pointer transition-colors duration-150 ${
                        active
                          ? 'border-[#0B57D0] bg-[#0B57D0]/5 ring-1 ring-[#0B57D0]'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#0F172A]">{plan.label}</span>
                        {plan.discountPercent > 0 && (
                          <span className="text-xs font-medium text-emerald-700 tabular-nums">
                            -{plan.discountPercent}%
                          </span>
                        )}
                      </div>
                      <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-[#0B57D0]">
                        {formatPrice(planPrice)}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live Expiration Date Preview */}
            <div className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
              <div className="flex items-center gap-2.5 text-slate-700">
                <CalendarDays className="h-4 w-4 shrink-0 text-[#0B57D0]" />
                <span>{isRenewal ? 'Yangi tugash sanasi' : 'Kurs tugash sanasi'}</span>
              </div>
              <span className="font-mono font-semibold tabular-nums text-[#0F172A]">
                {formatDate(previewExpiry.toISOString())}
              </span>
            </div>

            {/* Step 2: Payment Method */}
            <div className="space-y-2.5">
              <p className="text-sm font-semibold text-[#0F172A]">2. Toʻlov usulini tanlang</p>
              <div className="grid grid-cols-2 gap-2.5">
                {PAYMENT_METHODS.map((item) => {
                  const active = item.id === method;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setMethod(item.id);
                        setPayerNumber(item.id === 'card' ? '' : userPhone);
                        setFormError('');
                      }}
                      className={`flex flex-col rounded-lg border px-3.5 py-2.5 text-left cursor-pointer transition-colors duration-150 ${
                        active
                          ? 'border-[#0B57D0] bg-[#0B57D0]/5 ring-1 ring-[#0B57D0]'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <span className="text-sm font-semibold text-[#0F172A]">{item.label}</span>
                      <span className="text-xs text-slate-500">{item.subtitle}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Numeric payer field */}
            <NumericPhoneInput
              id="checkout-payer-number"
              label={
                method === 'card'
                  ? 'Karta raqami (16 ta raqam)'
                  : 'Toʻlov uchun telefon raqam (faqat raqam)'
              }
              value={payerNumber}
              onChange={(digits) => {
                setPayerNumber(digits);
                if (formError) setFormError('');
              }}
              placeholder={method === 'card' ? '8600123412341234' : '998901234567'}
              maxLength={method === 'card' ? 16 : 15}
              required
              helperText={
                method === 'card'
                  ? 'Faqat 16 ta raqam kiritiladi.'
                  : 'Faqat raqamlar kiritiladi.'
              }
            />

            {formError && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
              >
                {formError}
              </div>
            )}

            <div className="space-y-3 border-t border-slate-200 pt-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-600">Jami toʻlov</span>
                <span className="font-mono text-lg font-bold tabular-nums text-[#0F172A]">
                  {formatPrice(amount)}
                </span>
              </div>

              <button
                type="submit"
                className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0B57D0] px-4 text-sm font-semibold text-white cursor-pointer transition-colors duration-150 hover:bg-[#0842A0]"
              >
                <CreditCard className="h-4 w-4" />
                <span>{formatPrice(amount)} toʻlash va ochish</span>
              </button>

              <p className="text-center text-xs leading-relaxed text-slate-500">
                Bu sinov rejimidagi toʻlov tasdiqlash oynasidir — haqiqiy kartangizdan pul
                yechilmaydi.
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
