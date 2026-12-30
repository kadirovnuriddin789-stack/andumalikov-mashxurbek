import React, { useEffect, useState } from 'react';
import { X, Eye, EyeOff } from 'lucide-react';
import type { UserAccount } from '../types';
import { NumericPhoneInput } from './NumericPhoneInput';
import { sanitizeDigitsOnly } from '../utils/format';
import { generateId, hashPassword } from '../utils/storage';

interface AuthModalProps {
  isOpen: boolean;
  initialMode: 'register' | 'login';
  users: UserAccount[];
  onClose: () => void;
  onAuthenticated: (user: UserAccount, isNewAccount: boolean) => void;
}

export function AuthModal({
  isOpen,
  initialMode,
  users,
  onClose,
  onAuthenticated,
}: AuthModalProps) {
  const [mode, setMode] = useState<'register' | 'login'>(initialMode);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [phoneError, setPhoneError] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setPhoneError('');
      setFormError('');
      setPassword('');
    }
  }, [isOpen, initialMode]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPhoneError('');
    setFormError('');

    const digits = sanitizeDigitsOnly(phone);
    if (!/^\d+$/.test(digits) || digits.length < 9 || digits.length > 15) {
      setPhoneError('Telefon raqami faqat 9–15 ta raqamdan iborat boʻlishi kerak.');
      return;
    }

    if (mode === 'register') {
      const trimmedName = fullName.trim();
      if (trimmedName.length < 2) {
        setFormError('Iltimos, ism va familiyangizni toʻliq kiriting.');
        return;
      }
      if (password.length < 6) {
        setFormError('Parol kamida 6 ta belgidan iborat boʻlishi kerak.');
        return;
      }

      const existing = users.find((u) => u.phone === digits);
      if (existing) {
        setPhoneError('Bu telefon raqami allaqachon roʻyxatdan oʻtgan. Kirish boʻlimidan kiring.');
        return;
      }

      setSubmitting(true);
      try {
        const userId = generateId('usr');
        const passwordHash = await hashPassword(password, digits);
        const newUser: UserAccount = {
          id: userId,
          fullName: trimmedName,
          phone: digits,
          passwordHash,
          createdAt: new Date().toISOString(),
        };
        onAuthenticated(newUser, true);
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // Login mode
    if (!password) {
      setFormError('Iltimos, parolni kiriting.');
      return;
    }

    setSubmitting(true);
    try {
      const user = users.find((u) => u.phone === digits);
      if (!user) {
        setFormError('Ushbu raqam bilan akkaunt topilmadi. Avval roʻyxatdan oʻting.');
        return;
      }
      const attemptedHash = await hashPassword(password, digits);
      if (attemptedHash !== user.passwordHash) {
        setFormError('Parol notoʻgʻri kiritildi. Qaytadan urinib koʻring.');
        return;
      }
      onAuthenticated(user, false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[440px] rounded-xl border border-slate-200 bg-white p-6 shadow-xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="auth-modal-title" className="font-display text-xl font-bold text-[#0F172A]">
              {mode === 'register' ? 'Roʻyxatdan oʻtish' : 'Shaxsiy kabinetga kirish'}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {mode === 'register'
                ? 'Kurslarni sotib olish va tugash sanasini kuzatish uchun akkaunt yarating.'
                : 'Telefon raqamingiz (faqat raqam) va parolingizni kiriting.'}
            </p>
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

        {/* Mode segmented switch */}
        <div className="mt-5 grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setPhoneError('');
              setFormError('');
            }}
            className={`rounded-md py-2 text-sm font-medium whitespace-nowrap cursor-pointer transition-colors duration-150 ${
              mode === 'register'
                ? 'bg-white text-[#0F172A] shadow-xs'
                : 'text-slate-600 hover:text-[#0F172A]'
            }`}
          >
            Roʻyxatdan oʻtish
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setPhoneError('');
              setFormError('');
            }}
            className={`rounded-md py-2 text-sm font-medium whitespace-nowrap cursor-pointer transition-colors duration-150 ${
              mode === 'login'
                ? 'bg-white text-[#0F172A] shadow-xs'
                : 'text-slate-600 hover:text-[#0F172A]'
            }`}
          >
            Kirish
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          {mode === 'register' && (
            <div className="space-y-1.5">
              <label htmlFor="auth-fullname" className="block text-sm font-medium text-[#0F172A]">
                Ism va familiya
              </label>
              <input
                id="auth-fullname"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Masalan: Akmaljon Karimov"
                maxLength={80}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 outline-none transition-colors duration-150 focus:border-[#0B57D0] focus:ring-2 focus:ring-[#0B57D0]/15"
              />
            </div>
          )}

          <NumericPhoneInput
            id="auth-phone"
            label="Telefon raqam (faqat raqam)"
            value={phone}
            onChange={(digits) => {
              setPhone(digits);
              if (phoneError) setPhoneError('');
            }}
            placeholder="998901234567"
            maxLength={15}
            required
            error={phoneError}
          />

          <div className="space-y-1.5">
            <label htmlFor="auth-password" className="block text-sm font-medium text-[#0F172A]">
              Parol
            </label>
            <div className="relative">
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'register' ? 'Kamida 6 ta belgi' : 'Parolingizni kiriting'}
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 pr-11 text-sm text-[#0F172A] placeholder:text-slate-400 outline-none transition-colors duration-150 focus:border-[#0B57D0] focus:ring-2 focus:ring-[#0B57D0]/15"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Parolni yashirish' : 'Parolni koʻrsatish'}
                className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {formError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
            >
              {formError}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex h-11 w-full items-center justify-center rounded-lg bg-[#0B57D0] px-4 text-sm font-semibold text-white cursor-pointer transition-colors duration-150 hover:bg-[#0842A0] disabled:opacity-60"
          >
            {submitting
              ? 'Tekshirilmoqda...'
              : mode === 'register'
                ? 'Hisob yaratish'
                : 'Kabinetga kirish'}
          </button>

          <p className="text-center text-xs leading-relaxed text-slate-500">
            Maʼlumotlaringiz ushbu brauzerda mahalliy saqlanadi. Roʻyxatdan oʻtishda telefon
            maydoniga faqat raqamlar yoziladi.
          </p>
        </form>
      </div>
    </div>
  );
}
