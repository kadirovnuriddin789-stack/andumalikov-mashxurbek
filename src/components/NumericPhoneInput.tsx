import React, { useEffect, useRef, useState } from 'react';
import { sanitizeDigitsOnly } from '../utils/format';

interface NumericPhoneInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (digits: string) => void;
  placeholder?: string;
  maxLength?: number;
  required?: boolean;
  error?: string;
  helperText?: string;
  autoComplete?: string;
}

const ALLOWED_KEYS = new Set([
  'Backspace',
  'Delete',
  'Tab',
  'Escape',
  'Enter',
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  'Home',
  'End',
]);

export function NumericPhoneInput({
  id,
  label,
  value,
  onChange,
  placeholder = '998901234567',
  maxLength = 15,
  required = false,
  error,
  helperText = 'Faqat raqamlar kiritiladi (harf va belgilar qabul qilinmaydi).',
  autoComplete = 'tel-national',
}: NumericPhoneInputProps) {
  const [rejectedWarning, setRejectedWarning] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const triggerRejectedHint = () => {
    setRejectedWarning(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setRejectedWarning(false);
    }, 2400);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (ALLOWED_KEYS.has(e.key)) return;
    if (/^[0-9]$/.test(e.key)) return;

    e.preventDefault();
    triggerRejectedHint();
  };

  const handleBeforeInput = (e: React.FormEvent<HTMLInputElement>) => {
    const nativeEvent = e.nativeEvent as InputEvent;
    const incoming = nativeEvent.data;
    if (incoming && /\D/.test(incoming)) {
      e.preventDefault();
      triggerRejectedHint();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text');
    if (/\D/.test(pasted)) {
      triggerRejectedHint();
    }
    e.preventDefault();
    const digitsOnly = sanitizeDigitsOnly(pasted);
    if (!digitsOnly) return;

    const input = e.currentTarget;
    const start = input.selectionStart ?? value.length;
    const end = input.selectionEnd ?? value.length;
    const merged = sanitizeDigitsOnly(value.slice(0, start) + digitsOnly + value.slice(end)).slice(
      0,
      maxLength,
    );
    onChange(merged);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const cleaned = sanitizeDigitsOnly(raw).slice(0, maxLength);
    if (raw !== cleaned) {
      triggerRejectedHint();
    }
    onChange(cleaned);
  };

  const showBorderError = Boolean(error || rejectedWarning);

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-[#0F172A]">
        {label}
      </label>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        autoComplete={autoComplete}
        required={required}
        maxLength={maxLength}
        value={value}
        onKeyDown={handleKeyDown}
        onBeforeInput={handleBeforeInput}
        onPaste={handlePaste}
        onChange={handleChange}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        aria-describedby={`${id}-hint`}
        className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#0F172A] placeholder:text-slate-400 outline-none transition-colors duration-150 focus:ring-2 ${
          showBorderError
            ? 'border-amber-600 focus:border-amber-600 focus:ring-amber-600/20'
            : 'border-slate-300 focus:border-[#0B57D0] focus:ring-[#0B57D0]/15'
        }`}
      />
      <p
        id={`${id}-hint`}
        className={`text-xs leading-snug ${
          error
            ? 'text-red-700 font-medium'
            : rejectedWarning
              ? 'text-amber-700 font-medium'
              : 'text-slate-500'
        }`}
      >
        {error
          ? error
          : rejectedWarning
            ? 'Faqat raqam (0–9) yozish mumkin. Harf va belgilar bloklandi.'
            : helperText}
      </p>
    </div>
  );
}
