import type { Enrollment, PaymentRecord, UserAccount } from '../types';

const KEYS = {
  users: 'bilim_ai_users_v1',
  sessionUserId: 'bilim_ai_session_user_id_v1',
  enrollments: 'bilim_ai_enrollments_v1',
  payments: 'bilim_ai_payments_v1',
} as const;

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export async function hashPassword(password: string, salt: string): Promise<string> {
  const input = `${salt}:${password}`;
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const data = new TextEncoder().encode(input);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback deterministic hash if SubtleCrypto is unavailable
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h += (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24);
  }
  return (h >>> 0).toString(16);
}

export function loadUsers(): UserAccount[] {
  return readJson<UserAccount[]>(KEYS.users, []);
}

export function saveUsers(users: UserAccount[]): void {
  writeJson(KEYS.users, users);
}

export function loadSessionUserId(): string | null {
  try {
    return window.localStorage.getItem(KEYS.sessionUserId);
  } catch {
    return null;
  }
}

export function saveSessionUserId(userId: string | null): void {
  try {
    if (userId) {
      window.localStorage.setItem(KEYS.sessionUserId, userId);
    } else {
      window.localStorage.removeItem(KEYS.sessionUserId);
    }
  } catch {
    // Ignore storage errors
  }
}

export function loadEnrollments(): Enrollment[] {
  return readJson<Enrollment[]>(KEYS.enrollments, []);
}

export function saveEnrollments(enrollments: Enrollment[]): void {
  writeJson(KEYS.enrollments, enrollments);
}

export function loadPayments(): PaymentRecord[] {
  return readJson<PaymentRecord[]>(KEYS.payments, []);
}

export function savePayments(payments: PaymentRecord[]): void {
  writeJson(KEYS.payments, payments);
}

export function generateId(prefix: string): string {
  if (typeof window !== 'undefined' && window.crypto?.randomUUID) {
    return `${prefix}_${window.crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function generateReceiptNumber(): string {
  const num = Math.floor(100000 + Math.random() * 900000);
  const year = new Date().getFullYear();
  return `BA-${year}-${num}`;
}
