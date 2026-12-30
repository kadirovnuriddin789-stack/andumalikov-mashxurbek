export type CourseCategory = 'all' | 'ai' | 'programming' | 'design' | 'marketing' | 'language';

export type PaymentMethod = 'payme' | 'click' | 'uzum' | 'card';

export type AppView = 'home' | 'courses' | 'ai' | 'cabinet';

export interface CourseLesson {
  id: string;
  title: string;
  durationMin: number;
  summary: string;
  content: string;
  practiceTask: string;
}

export interface Course {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<CourseCategory, 'all'>;
  categoryLabel: string;
  level: string;
  instructor: string;
  instructorRole: string;
  monthlyPrice: number;
  lessonsCount: number;
  totalHours: number;
  studentsCount: number;
  imageUrl?: string;
  accentTone?: string;
  description: string;
  highlights: string[];
  lessons: CourseLesson[];
}

export interface DurationPlan {
  id: '1m' | '3m' | '6m' | '12m';
  label: string;
  months: number;
  days: number;
  discountPercent: number;
}

export interface UserAccount {
  id: string;
  fullName: string;
  phone: string; // Digits only (e.g. "998901234567" or "901234567")
  passwordHash: string;
  createdAt: string; // ISO string
}

export interface Enrollment {
  id: string;
  userId: string;
  courseId: string;
  purchasedAt: string; // ISO string
  expiresAt: string; // ISO string
  totalDaysGranted: number;
  planLabel: string;
  completedLessonIds: string[];
  lastAccessedAt?: string;
}

export interface PaymentRecord {
  id: string;
  receiptNumber: string;
  userId: string;
  courseId: string;
  courseTitle: string;
  planLabel: string;
  daysAdded: number;
  amount: number;
  method: PaymentMethod;
  type: 'purchase' | 'renewal';
  paidAt: string; // ISO string
  expiresAtAfter: string; // ISO string
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  isError?: boolean;
}
