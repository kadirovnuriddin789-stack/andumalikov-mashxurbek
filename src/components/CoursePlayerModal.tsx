import { useEffect, useState } from 'react';
import {
  X,
  CheckCircle2,
  Circle,
  CalendarDays,
  AlertTriangle,
  Clock,
  BookOpen,
} from 'lucide-react';
import type { Course, Enrollment } from '../types';
import { formatDate, getExpirationInfo } from '../utils/format';
import { AiMentorPanel } from './AiMentorPanel';

interface CoursePlayerModalProps {
  course: Course | null;
  enrollment: Enrollment | null;
  onClose: () => void;
  onToggleLesson: (enrollmentId: string, lessonId: string) => void;
  onRenewCourse: (course: Course) => void;
}

export function CoursePlayerModal({
  course,
  enrollment,
  onClose,
  onToggleLesson,
  onRenewCourse,
}: CoursePlayerModalProps) {
  const [selectedLessonIndex, setSelectedLessonIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<'lesson' | 'ai'>('lesson');

  useEffect(() => {
    if (course) {
      setSelectedLessonIndex(0);
      setActiveTab('lesson');
    }
  }, [course?.id]);

  useEffect(() => {
    if (!course) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [course, onClose]);

  if (!course || !enrollment) return null;

  const exp = getExpirationInfo(enrollment);
  const isExpired = exp.status === 'expired';
  const currentLesson = course.lessons[selectedLessonIndex] ?? course.lessons[0];
  const isCompleted = enrollment.completedLessonIds.includes(currentLesson.id);
  const completedCount = course.lessons.filter((l) =>
    enrollment.completedLessonIds.includes(l.id),
  ).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-3 sm:p-5 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="player-modal-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-[1040px] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar with clear expiration date */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-slate-50 px-5 py-4">
          <div className="min-w-0">
            <h2
              id="player-modal-title"
              className="font-display text-lg font-bold text-[#0F172A] truncate"
            >
              {course.title}
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5 font-medium">
                {exp.status === 'expired' ? (
                  <AlertTriangle className="h-3.5 w-3.5 text-red-700" />
                ) : exp.status === 'expiring' ? (
                  <Clock className="h-3.5 w-3.5 text-amber-700" />
                ) : (
                  <CalendarDays className="h-3.5 w-3.5 text-emerald-700" />
                )}
                <span
                  className={
                    exp.status === 'expired'
                      ? 'text-red-700'
                      : exp.status === 'expiring'
                        ? 'text-amber-700'
                        : 'text-emerald-700'
                  }
                >
                  {exp.statusLabel}
                </span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                Tugash sanasi: {formatDate(enrollment.expiresAt)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{exp.remainingText}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onRenewCourse(course)}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] whitespace-nowrap cursor-pointer hover:bg-slate-100"
            >
              Muddatni uzaytirish
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Yopish"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200 hover:text-slate-900 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {isExpired ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
            <AlertTriangle className="h-10 w-10 text-red-700" />
            <h3 className="mt-4 font-display text-xl font-bold text-[#0F172A]">
              Ushbu kursning amal qilish muddati tugagan
            </h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">
              Kurs <span className="font-mono font-semibold tabular-nums">{formatDate(enrollment.expiresAt)}</span> sanasida tugagan. Darslar va AI ustoz bilan mashqlarni davom ettirish uchun obuna muddatini uzaytiring.
            </p>
            <button
              type="button"
              onClick={() => onRenewCourse(course)}
              className="mt-6 rounded-lg bg-[#0B57D0] px-6 py-2.5 text-sm font-semibold text-white cursor-pointer hover:bg-[#0842A0]"
            >
              Kurs muddatini uzaytirish
            </button>
          </div>
        ) : (
          <div className="grid flex-1 overflow-hidden md:grid-cols-[290px_1fr]">
            {/* Sidebar syllabus */}
            <aside className="overflow-y-auto border-b border-slate-200 bg-slate-50/60 p-4 md:border-b-0 md:border-r">
              <div className="mb-3 flex items-center justify-between text-xs text-slate-600">
                <span className="font-semibold text-[#0F172A]">Darslar rejasi</span>
                <span className="font-mono tabular-nums">
                  {completedCount}/{course.lessons.length} bajarildi
                </span>
              </div>
              <div className="space-y-1.5">
                {course.lessons.map((lesson, idx) => {
                  const done = enrollment.completedLessonIds.includes(lesson.id);
                  const active = idx === selectedLessonIndex;
                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => {
                        setSelectedLessonIndex(idx);
                        setActiveTab('lesson');
                      }}
                      className={`flex w-full items-start gap-2.5 rounded-lg p-3 text-left cursor-pointer transition-colors ${
                        active
                          ? 'bg-white border border-slate-200 shadow-xs text-[#0B57D0]'
                          : 'border border-transparent text-slate-700 hover:bg-white/80'
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                      ) : (
                        <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-medium leading-snug">{lesson.title}</p>
                        <p className="mt-0.5 text-xs text-slate-500 font-mono tabular-nums">
                          {lesson.durationMin} daqiqa
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Main content area */}
            <div className="flex flex-1 flex-col overflow-y-auto p-5 sm:p-6">
              {/* Functional tab selector */}
              <div className="mb-5 flex items-center gap-1 rounded-lg bg-slate-100 p-1 w-fit">
                <button
                  type="button"
                  onClick={() => setActiveTab('lesson')}
                  className={`rounded-md px-3.5 py-1.5 text-sm font-medium whitespace-nowrap cursor-pointer transition-colors ${
                    activeTab === 'lesson'
                      ? 'bg-white text-[#0F172A] shadow-xs'
                      : 'text-slate-600 hover:text-[#0F172A]'
                  }`}
                >
                  Dars matni
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('ai')}
                  className={`rounded-md px-3.5 py-1.5 text-sm font-medium whitespace-nowrap cursor-pointer transition-colors ${
                    activeTab === 'ai'
                      ? 'bg-white text-[#0F172A] shadow-xs'
                      : 'text-slate-600 hover:text-[#0F172A]'
                  }`}
                >
                  AI Ustoz bilan mashq
                </button>
              </div>

              {activeTab === 'lesson' ? (
                <div className="space-y-6">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>{course.categoryLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {currentLesson.durationMin} daqiqa
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-2xl font-bold text-[#0F172A]">
                      {currentLesson.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600">{currentLesson.summary}</p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 text-[15px] leading-relaxed text-[#0F172A]">
                    {currentLesson.content}
                  </div>

                  <div className="space-y-2 border-t border-slate-200 pt-5">
                    <h4 className="font-display text-sm font-semibold text-[#0F172A]">
                      Amaliy topshiriq
                    </h4>
                    <p className="text-sm leading-relaxed text-slate-700">
                      {currentLesson.practiceTask}
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab('ai')}
                      className="mt-2 text-sm font-semibold text-[#0B57D0] hover:underline cursor-pointer"
                    >
                      Topshiriqni AI Ustoz bilan bajarish →
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
                    <button
                      type="button"
                      onClick={() => onToggleLesson(enrollment.id, currentLesson.id)}
                      className={`flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-semibold cursor-pointer transition-colors ${
                        isCompleted
                          ? 'border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                          : 'bg-[#0B57D0] text-white hover:bg-[#0842A0]'
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>
                        {isCompleted ? 'Dars yakunlangan' : 'Darsni yakunlangan deb belgilash'}
                      </span>
                    </button>

                    {selectedLessonIndex < course.lessons.length - 1 && (
                      <button
                        type="button"
                        onClick={() => setSelectedLessonIndex((prev) => prev + 1)}
                        className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-[#0F172A] cursor-pointer hover:bg-slate-50"
                      >
                        Keyingi dars →
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <AiMentorPanel
                  compact
                  title={`${currentLesson.title} — AI Ustoz`}
                  subtitle="Ushbu dars boʻyicha savol bering yoki amaliy topshiriqni tekshirtiring."
                  courseContext={`Kurs: ${course.title}. Joriy dars: ${currentLesson.title}. Mavzu: ${currentLesson.summary}. Topshiriq: ${currentLesson.practiceTask}`}
                  suggestedPrompts={[
                    'Shu darsni oddiy misol bilan tushuntiring',
                    'Amaliy topshiriqni bajarishga yordam bering',
                    'Menga shu mavzudan 3 ta test savoli bering',
                  ]}
                />
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
