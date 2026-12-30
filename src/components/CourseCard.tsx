import { useState } from 'react';
import { BookOpen, CalendarDays, AlertTriangle } from 'lucide-react';
import type { Course, Enrollment } from '../types';
import { formatDate, formatPrice, getExpirationInfo } from '../utils/format';

interface CourseCardProps {
  course: Course;
  enrollment?: Enrollment;
  onBuyOrRenew: (course: Course) => void;
  onOpenCourse: (course: Course, enrollment: Enrollment) => void;
}

export function CourseCard({
  course,
  enrollment,
  onBuyOrRenew,
  onOpenCourse,
}: CourseCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const exp = enrollment ? getExpirationInfo(enrollment) : null;

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-colors duration-200 hover:border-slate-300">
      {/* Visual container */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        {course.imageUrl && !imgFailed ? (
          <img
            src={course.imageUrl}
            alt={course.title}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col justify-between bg-[#0F172A] p-6 text-white">
            <span className="font-mono text-xs tracking-wide text-slate-300">
              {course.categoryLabel}
            </span>
            <div>
              <BookOpen className="mb-3 h-7 w-7 text-sky-400" />
              <p className="font-display text-xl font-bold leading-snug text-balance">
                {course.title}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        {/* Clean unboxed metadata (zero-pill discipline) */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
          <span>{course.categoryLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{course.level}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{course.lessonsCount} dars</span>
        </div>

        <h3 className="mt-2 font-display text-lg font-bold text-[#0F172A] leading-snug">
          {course.title}
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-slate-600 line-clamp-2">
          {course.subtitle}
        </p>

        <p className="mt-3 mb-5 text-xs text-slate-500">
          Ustoz: <span className="font-medium text-slate-700">{course.instructor}</span>
        </p>

        {/* Enrollment status if already purchased */}
        {enrollment && exp && (
          <div
            className={`mb-5 flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs ${
              exp.status === 'expired'
                ? 'border-red-200 bg-red-50 text-red-800'
                : 'border-slate-200 bg-slate-50 text-slate-700'
            }`}
          >
            <span className="inline-flex items-center gap-1.5 font-medium">
              {exp.status === 'expired' ? (
                <AlertTriangle className="h-3.5 w-3.5 text-red-700" />
              ) : (
                <CalendarDays className="h-3.5 w-3.5 text-emerald-700" />
              )}
              {exp.status === 'expired' ? 'Muddati tugagan' : 'Sotib olingan'}
            </span>
            <span className="font-mono font-semibold tabular-nums">
              Tugashi: {formatDate(enrollment.expiresAt)}
            </span>
          </div>
        )}

        {/* Footer price + CTA */}
        <div className="mt-auto pt-4 flex items-center justify-between gap-3 border-t border-slate-100">
          <div>
            <p className="text-[11px] text-slate-500">1 oylik obuna</p>
            <p className="font-mono text-base font-bold tabular-nums text-[#0F172A]">
              {formatPrice(course.monthlyPrice)}
            </p>
          </div>

          {enrollment ? (
            <button
              type="button"
              onClick={() =>
                exp?.status === 'expired'
                  ? onBuyOrRenew(course)
                  : onOpenCourse(course, enrollment)
              }
              className="h-10 rounded-lg bg-[#0F172A] px-4 text-sm font-medium text-white whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:bg-slate-800"
            >
              {exp?.status === 'expired' ? 'Uzaytirish' : 'Ochish'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onBuyOrRenew(course)}
              className="h-10 rounded-lg bg-[#0B57D0] px-4 text-sm font-medium text-white whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:bg-[#0842A0]"
            >
              Sotib olish
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
