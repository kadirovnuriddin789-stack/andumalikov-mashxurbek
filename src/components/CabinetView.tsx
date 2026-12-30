import React, { useState } from 'react';
import {
  CalendarDays,
  Clock,
  AlertTriangle,
  LogOut,
  Edit3,
  BookOpen,
  ReceiptText,
  ArrowRight,
  Check,
  X,
} from 'lucide-react';
import type { Course, Enrollment, PaymentRecord, UserAccount } from '../types';
import {
  formatDate,
  formatDateTime,
  formatPrice,
  getExpirationInfo,
  sanitizeDigitsOnly,
} from '../utils/format';
import { NumericPhoneInput } from './NumericPhoneInput';

interface CabinetViewProps {
  user: UserAccount | null;
  courses: Course[];
  enrollments: Enrollment[];
  payments: PaymentRecord[];
  allUsers: UserAccount[];
  onOpenAuth: (mode: 'register' | 'login') => void;
  onUpdateProfile: (fullName: string, phone: string) => void;
  onLogout: () => void;
  onOpenCoursePlayer: (course: Course, enrollment: Enrollment) => void;
  onRenewCourse: (course: Course) => void;
  onBrowseCourses: () => void;
}

export function CabinetView({
  user,
  courses,
  enrollments,
  payments,
  allUsers,
  onOpenAuth,
  onUpdateProfile,
  onLogout,
  onOpenCoursePlayer,
  onRenewCourse,
  onBrowseCourses,
}: CabinetViewProps) {
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(user?.fullName ?? '');
  const [editPhone, setEditPhone] = useState(user?.phone ?? '');
  const [editError, setEditError] = useState('');

  if (!user) {
    return (
      <section className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-xl rounded-xl border border-slate-200 bg-white p-8 text-center sm:p-10">
          <h1 className="font-display text-2xl font-bold text-[#0F172A] sm:text-3xl">
            Shaxsiy kabinet
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            Sotib olgan kurslaringiz, qolgan kunlar soni, aniq tugash sanasi va toʻlovlar
            tarixini koʻrish uchun roʻyxatdan oʻting yoki akkauntingizga kiring.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => onOpenAuth('register')}
              className="h-11 rounded-lg bg-[#0B57D0] px-6 text-sm font-semibold text-white cursor-pointer hover:bg-[#0842A0]"
            >
              Roʻyxatdan oʻtish
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="h-11 rounded-lg border border-slate-300 bg-white px-6 text-sm font-semibold text-[#0F172A] cursor-pointer hover:bg-slate-50"
            >
              Kirish
            </button>
          </div>
        </div>
      </section>
    );
  }

  const userEnrollments = enrollments.filter((e) => e.userId === user.id);
  const userPayments = payments
    .filter((p) => p.userId === user.id)
    .sort((a, b) => new Date(b.paidAt).getTime() - new Date(a.paidAt).getTime());

  const activeCount = userEnrollments.filter((e) => getExpirationInfo(e).status === 'active').length;
  const expiringCount = userEnrollments.filter(
    (e) => getExpirationInfo(e).status === 'expiring',
  ).length;
  const completedLessonsTotal = userEnrollments.reduce(
    (acc, e) => acc + e.completedLessonIds.length,
    0,
  );

  const startEdit = () => {
    setEditName(user.fullName);
    setEditPhone(user.phone);
    setEditError('');
    setEditing(true);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setEditError('');
    const trimmed = editName.trim();
    const digits = sanitizeDigitsOnly(editPhone);
    if (trimmed.length < 2) {
      setEditError('Ism va familiyani kiriting.');
      return;
    }
    if (digits.length < 9 || digits.length > 15) {
      setEditError('Telefon raqami faqat 9–15 ta raqamdan iborat boʻlishi kerak.');
      return;
    }
    const taken = allUsers.some((u) => u.id !== user.id && u.phone === digits);
    if (taken) {
      setEditError('Bu telefon raqami boshqa foydalanuvchi tomonidan band qilingan.');
      return;
    }
    onUpdateProfile(trimmed, digits);
    setEditing(false);
  };

  return (
    <section className="mx-auto max-w-[1200px] space-y-10 px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      {/* Header & Profile */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-7">
        {editing ? (
          <form onSubmit={handleSaveProfile} className="space-y-4 max-w-lg">
            <h1 className="font-display text-xl font-bold text-[#0F172A]">
              Profil maʼlumotlarini tahrirlash
            </h1>
            <div className="space-y-1.5">
              <label htmlFor="edit-name" className="block text-sm font-medium text-[#0F172A]">
                Ism va familiya
              </label>
              <input
                id="edit-name"
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] outline-none focus:border-[#0B57D0] focus:ring-2 focus:ring-[#0B57D0]/15"
              />
            </div>
            <NumericPhoneInput
              id="edit-phone"
              label="Telefon raqam (faqat raqam)"
              value={editPhone}
              onChange={(digits) => setEditPhone(digits)}
              maxLength={15}
              required
            />
            {editError && (
              <p className="text-sm font-medium text-red-700" role="alert">
                {editError}
              </p>
            )}
            <div className="flex items-center gap-2.5">
              <button
                type="submit"
                className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#0B57D0] px-4 text-sm font-semibold text-white cursor-pointer hover:bg-[#0842A0]"
              >
                <Check className="h-4 w-4" />
                <span>Saqlash</span>
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-[#0F172A] cursor-pointer hover:bg-slate-50"
              >
                <X className="h-4 w-4" />
                <span>Bekor qilish</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <h1 className="font-display text-2xl font-bold text-[#0F172A] sm:text-3xl">
                {user.fullName}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600">
                <span className="font-mono tabular-nums">Telefon: {user.phone}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  Aʼzo boʻlgan: {formatDate(user.createdAt)}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={startEdit}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-[#0F172A] whitespace-nowrap cursor-pointer hover:bg-slate-50"
              >
                <Edit3 className="h-4 w-4" />
                <span>Tahrirlash</span>
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-red-700 whitespace-nowrap cursor-pointer hover:bg-red-50 hover:border-red-200"
              >
                <LogOut className="h-4 w-4" />
                <span>Chiqish</span>
              </button>
            </div>
          </div>
        )}

        {/* Summary strip */}
        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-200 pt-6 sm:grid-cols-3">
          <div>
            <p className="text-xs text-slate-500">Faol kurslar</p>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#0F172A]">
              {activeCount + expiringCount}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Tugashiga 7 kun yoki kam qolgan</p>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-amber-700">
              {expiringCount}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Yakunlangan darslar</p>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#0B57D0]">
              {completedLessonsTotal}
            </p>
          </div>
        </div>
      </div>

      {/* Purchased courses with unmistakable expiration dates */}
      <div className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#0F172A]">Mening kurslarim</h2>
            <p className="mt-1 text-sm text-slate-600">
              Har bir sotib olingan kursning boshlanish sanasi, tugash sanasi va qolgan kunlari
              shu yerda koʻrinadi.
            </p>
          </div>
          <button
            type="button"
            onClick={onBrowseCourses}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B57D0] hover:underline cursor-pointer"
          >
            <span>Yana kurs koʻrish</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {userEnrollments.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
            <BookOpen className="mx-auto h-9 w-9 text-slate-400" />
            <h3 className="mt-3 font-display text-lg font-semibold text-[#0F172A]">
              Hozircha sotib olingan kurslar yoʻq
            </h3>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
              Oʻzingizga mos kursni tanlab sotib oling — shundan soʻng u shu yerda aniq tugash
              sanasi va AI ustoz bilan ochiladi.
            </p>
            <button
              type="button"
              onClick={onBrowseCourses}
              className="mt-5 h-11 rounded-lg bg-[#0B57D0] px-6 text-sm font-semibold text-white cursor-pointer hover:bg-[#0842A0]"
            >
              Kurslar katalogiga oʻtish
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {userEnrollments.map((enrollment) => {
              const course = courses.find((c) => c.id === enrollment.courseId);
              if (!course) return null;

              const exp = getExpirationInfo(enrollment);
              const lessonPercent =
                course.lessons.length > 0
                  ? Math.round(
                      (enrollment.completedLessonIds.length / course.lessons.length) * 100,
                    )
                  : 0;

              return (
                <article
                  key={enrollment.id}
                  className="flex flex-col rounded-xl border border-slate-200 bg-white p-6"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500">
                        {course.categoryLabel} · {enrollment.planLabel}
                      </p>
                      <h3 className="mt-1 font-display text-lg font-bold text-[#0F172A] leading-snug">
                        {course.title}
                      </h3>
                    </div>
                  </div>

                  {/* Expiration status panel (dual-coded color + icon + text) */}
                  <div
                    className={`mt-5 rounded-lg border p-4 ${
                      exp.status === 'expired'
                        ? 'border-red-200 bg-red-50/70'
                        : exp.status === 'expiring'
                          ? 'border-amber-200 bg-amber-50/70'
                          : 'border-slate-200 bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-sm font-semibold">
                        {exp.status === 'expired' ? (
                          <>
                            <AlertTriangle className="h-4 w-4 shrink-0 text-red-700" />
                            <span className="text-red-800">{exp.statusLabel}</span>
                          </>
                        ) : exp.status === 'expiring' ? (
                          <>
                            <Clock className="h-4 w-4 shrink-0 text-amber-700" />
                            <span className="text-amber-800">{exp.statusLabel}</span>
                          </>
                        ) : (
                          <>
                            <CalendarDays className="h-4 w-4 shrink-0 text-emerald-700" />
                            <span className="text-emerald-800">{exp.statusLabel}</span>
                          </>
                        )}
                      </div>
                      <span
                        className={`font-mono text-sm font-bold tabular-nums ${
                          exp.status === 'expired'
                            ? 'text-red-800'
                            : exp.status === 'expiring'
                              ? 'text-amber-800'
                              : 'text-[#0F172A]'
                        }`}
                      >
                        {exp.remainingText}
                      </span>
                    </div>

                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          exp.status === 'expired'
                            ? 'bg-red-600'
                            : exp.status === 'expiring'
                              ? 'bg-amber-600'
                              : 'bg-[#0B57D0]'
                        }`}
                        style={{ width: `${exp.progressPercent}%` }}
                      />
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <p className="text-slate-500">Sotib olingan sana</p>
                        <p className="mt-0.5 font-mono font-semibold tabular-nums text-[#0F172A]">
                          {formatDate(enrollment.purchasedAt)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-slate-500">Tugash sanasi</p>
                        <p
                          className={`mt-0.5 font-mono font-bold tabular-nums ${
                            exp.status === 'expired'
                              ? 'text-red-800'
                              : exp.status === 'expiring'
                                ? 'text-amber-800'
                                : 'text-[#0B57D0]'
                          }`}
                        >
                          {formatDate(enrollment.expiresAt)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Lesson progress */}
                  <div className="mt-4 flex items-center justify-between text-xs text-slate-600">
                    <span>Oʻquv jarayoni</span>
                    <span className="font-mono font-medium tabular-nums">
                      {enrollment.completedLessonIds.length}/{course.lessons.length} dars ({lessonPercent}%)
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="mt-5 flex flex-wrap gap-2.5 pt-4 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => onOpenCoursePlayer(course, enrollment)}
                      className="flex h-10 flex-1 items-center justify-center rounded-lg bg-[#0B57D0] px-4 text-sm font-semibold text-white whitespace-nowrap cursor-pointer hover:bg-[#0842A0]"
                    >
                      {exp.status === 'expired' ? 'Natijani koʻrish' : 'Darslarga oʻtish'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onRenewCourse(course)}
                      className="flex h-10 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-[#0F172A] whitespace-nowrap cursor-pointer hover:bg-slate-50"
                    >
                      Muddatni uzaytirish
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Payment History Table */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <ReceiptText className="h-5 w-5 text-slate-600" />
          <h2 className="font-display text-xl font-bold text-[#0F172A]">Toʻlovlar tarixi</h2>
        </div>

        {userPayments.length === 0 ? (
          <p className="rounded-xl border border-slate-200 bg-white px-5 py-6 text-sm text-slate-500">
            Hali toʻlovlar amalga oshirilmagan.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-5 py-3.5">Chek</th>
                  <th className="px-5 py-3.5">Kurs</th>
                  <th className="px-5 py-3.5">Tarif</th>
                  <th className="px-5 py-3.5">Toʻlangan sana</th>
                  <th className="px-5 py-3.5">Tugash sanasi</th>
                  <th className="px-5 py-3.5">Usul</th>
                  <th className="px-5 py-3.5 text-right">Summa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {userPayments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-mono text-xs tabular-nums text-slate-600">
                      {payment.receiptNumber}
                    </td>
                    <td className="px-5 py-3.5 font-medium text-[#0F172A]">
                      {payment.courseTitle}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">
                      {payment.planLabel} ({payment.type === 'renewal' ? 'uzaytirish' : 'xarid'})
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs tabular-nums text-slate-600">
                      {formatDateTime(payment.paidAt)}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold tabular-nums text-[#0B57D0]">
                      {formatDate(payment.expiresAtAfter)}
                    </td>
                    <td className="px-5 py-3.5 uppercase text-xs font-medium text-slate-700">
                      {payment.method}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono font-semibold tabular-nums text-[#0F172A]">
                      {formatPrice(payment.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
