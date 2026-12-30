import type { Course, DurationPlan, Enrollment } from '../types';

export function formatPrice(amount: number): string {
  return `${Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} soʻm`;
}

export function formatDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}.${month}.${year}`;
}

export function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${day}.${month}.${year}, ${hours}:${minutes}`;
}

export function sanitizeDigitsOnly(value: string): string {
  return value.replace(/\D/g, '');
}

export function calculatePlanPrice(course: Course, plan: DurationPlan): number {
  const base = course.monthlyPrice * plan.months;
  const discounted = base * (1 - plan.discountPercent / 100);
  return Math.round(discounted / 1000) * 1000;
}

export function addDays(baseIso: string | Date, days: number): Date {
  const base = typeof baseIso === 'string' ? new Date(baseIso) : new Date(baseIso.getTime());
  base.setDate(base.getDate() + days);
  return base;
}

export interface ExpirationInfo {
  status: 'active' | 'expiring' | 'expired';
  statusLabel: string;
  daysLeft: number;
  hoursLeft: number;
  remainingText: string;
  progressPercent: number; // 0 to 100 representing remaining access time
}

export function getExpirationInfo(enrollment: Enrollment): ExpirationInfo {
  const now = Date.now();
  const purchasedMs = new Date(enrollment.purchasedAt).getTime();
  const expiresMs = new Date(enrollment.expiresAt).getTime();
  const diffMs = expiresMs - now;

  if (diffMs <= 0) {
    const daysAgo = Math.max(0, Math.floor(Math.abs(diffMs) / (1000 * 60 * 60 * 24)));
    return {
      status: 'expired',
      statusLabel: 'Muddati tugagan',
      daysLeft: 0,
      hoursLeft: 0,
      remainingText: daysAgo > 0 ? `${daysAgo} kun oldin tugagan` : 'Bugun tugagan',
      progressPercent: 0,
    };
  }

  const totalMs = Math.max(
    enrollment.totalDaysGranted * 24 * 60 * 60 * 1000,
    expiresMs - purchasedMs,
    1,
  );
  const progressPercent = Math.min(100, Math.max(2, Math.round((diffMs / totalMs) * 100)));

  const daysLeft = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const hoursLeft = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

  if (daysLeft <= 7) {
    return {
      status: 'expiring',
      statusLabel: 'Tugashga oz qoldi',
      daysLeft,
      hoursLeft,
      remainingText:
        daysLeft > 0 ? `${daysLeft} kun ${hoursLeft} soat qoldi` : `${Math.max(1, hoursLeft)} soat qoldi`,
      progressPercent,
    };
  }

  return {
    status: 'active',
    statusLabel: 'Faol',
    daysLeft,
    hoursLeft,
    remainingText: `${daysLeft} kun qoldi`,
    progressPercent,
  };
}
