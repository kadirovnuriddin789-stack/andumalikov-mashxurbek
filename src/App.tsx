import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Search } from 'lucide-react';
import type {
  AppView,
  Course,
  CourseCategory,
  DurationPlan,
  Enrollment,
  PaymentMethod,
  PaymentRecord,
  UserAccount,
} from './types';
import { COURSES, COURSE_CATEGORIES, HERO_IMAGE_URL } from './data/courses';
import {
  generateId,
  generateReceiptNumber,
  loadEnrollments,
  loadPayments,
  loadSessionUserId,
  loadUsers,
  saveEnrollments,
  savePayments,
  saveSessionUserId,
  saveUsers,
} from './utils/storage';
import { addDays, formatDate, getExpirationInfo } from './utils/format';
import { Navbar } from './components/Navbar';
import { CourseCard } from './components/CourseCard';
import { AuthModal } from './components/AuthModal';
import { CheckoutModal } from './components/CheckoutModal';
import { CoursePlayerModal } from './components/CoursePlayerModal';
import { CabinetView } from './components/CabinetView';
import { AiMentorPanel } from './components/AiMentorPanel';

export default function App() {
  const [users, setUsers] = useState<UserAccount[]>(() => loadUsers());
  const [sessionUserId, setSessionUserId] = useState<string | null>(() => loadSessionUserId());
  const [enrollments, setEnrollments] = useState<Enrollment[]>(() => loadEnrollments());
  const [payments, setPayments] = useState<PaymentRecord[]>(() => loadPayments());

  const [activeView, setActiveView] = useState<AppView>('home');
  const [selectedCategory, setSelectedCategory] = useState<CourseCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'register' | 'login'>('register');
  const [pendingCheckoutCourse, setPendingCheckoutCourse] = useState<Course | null>(null);

  const [checkoutCourse, setCheckoutCourse] = useState<Course | null>(null);
  const [activePlayerCourseId, setActivePlayerCourseId] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const currentUser = useMemo(
    () => users.find((u) => u.id === sessionUserId) ?? null,
    [users, sessionUserId],
  );

  const userEnrollments = useMemo(
    () => (currentUser ? enrollments.filter((e) => e.userId === currentUser.id) : []),
    [enrollments, currentUser],
  );

  const filteredCourses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return COURSES.filter((course) => {
      const matchCategory =
        selectedCategory === 'all' || course.category === selectedCategory;
      const matchSearch =
        !query ||
        course.title.toLowerCase().includes(query) ||
        course.subtitle.toLowerCase().includes(query) ||
        course.categoryLabel.toLowerCase().includes(query);
      return matchCategory && matchSearch;
    });
  }, [selectedCategory, searchQuery]);

  const userAiContext = useMemo(() => {
    if (!currentUser) {
      return 'Foydalanuvchi hali roʻyxatdan oʻtmagan.';
    }
    if (userEnrollments.length === 0) {
      return `Foydalanuvchi ismi: ${currentUser.fullName}. Hozircha sotib olingan kurslari yoʻq.`;
    }
    const details = userEnrollments
      .map((enrollment) => {
        const c = COURSES.find((item) => item.id === enrollment.courseId);
        const exp = getExpirationInfo(enrollment);
        return `${c?.title ?? enrollment.courseId} (Holat: ${exp.statusLabel}, Tugash sanasi: ${formatDate(enrollment.expiresAt)}, ${exp.remainingText})`;
      })
      .join('; ');
    return `Foydalanuvchi: ${currentUser.fullName}. Sotib olgan kurslari: ${details}.`;
  }, [currentUser, userEnrollments]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3600);
  };

  const handleNavigate = (view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAuth = (mode: 'register' | 'login') => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  const handleAuthenticated = (user: UserAccount, isNewAccount: boolean) => {
    if (isNewAccount) {
      const nextUsers = [...users, user];
      setUsers(nextUsers);
      saveUsers(nextUsers);
      showToast(`Xush kelibsiz, ${user.fullName}! Hisobingiz muvaffaqiyatli yaratildi.`);
    } else {
      showToast(`Yana xush kelibsiz, ${user.fullName}!`);
    }

    setSessionUserId(user.id);
    saveSessionUserId(user.id);
    setAuthModalOpen(false);

    if (pendingCheckoutCourse) {
      setCheckoutCourse(pendingCheckoutCourse);
      setPendingCheckoutCourse(null);
    } else if (activeView === 'home') {
      setActiveView('cabinet');
    }
  };

  const handleLogout = () => {
    setSessionUserId(null);
    saveSessionUserId(null);
    setActivePlayerCourseId(null);
    setActiveView('home');
    showToast('Siz shaxsiy kabinetdan chiqdingiz.');
  };

  const handleUpdateProfile = (fullName: string, phone: string) => {
    if (!currentUser) return;
    const nextUsers = users.map((u) =>
      u.id === currentUser.id ? { ...u, fullName, phone } : u,
    );
    setUsers(nextUsers);
    saveUsers(nextUsers);
    showToast('Profil maʼlumotlari saqlandi.');
  };

  const handleBuyOrRenew = (course: Course) => {
    if (!currentUser) {
      setPendingCheckoutCourse(course);
      handleOpenAuth('register');
      return;
    }
    setActivePlayerCourseId(null);
    setCheckoutCourse(course);
  };

  const handleConfirmPurchase = (
    course: Course,
    plan: DurationPlan,
    method: PaymentMethod,
    amount: number,
  ): PaymentRecord => {
    if (!currentUser) {
      throw new Error('Foydalanuvchi tizimga kirmagan.');
    }

    const now = new Date();
    const existing = enrollments.find(
      (e) => e.userId === currentUser.id && e.courseId === course.id,
    );

    let expiresDate: Date;
    let nextEnrollments: Enrollment[];

    if (existing) {
      const existingExp = new Date(existing.expiresAt);
      const baseDate = existingExp.getTime() > now.getTime() ? existingExp : now;
      expiresDate = addDays(baseDate, plan.days);

      const updated: Enrollment = {
        ...existing,
        expiresAt: expiresDate.toISOString(),
        totalDaysGranted:
          existingExp.getTime() > now.getTime()
            ? existing.totalDaysGranted + plan.days
            : plan.days,
        planLabel: plan.label,
      };
      nextEnrollments = enrollments.map((e) => (e.id === existing.id ? updated : e));
    } else {
      expiresDate = addDays(now, plan.days);
      const created: Enrollment = {
        id: generateId('enr'),
        userId: currentUser.id,
        courseId: course.id,
        purchasedAt: now.toISOString(),
        expiresAt: expiresDate.toISOString(),
        totalDaysGranted: plan.days,
        planLabel: plan.label,
        completedLessonIds: [],
      };
      nextEnrollments = [created, ...enrollments];
    }

    setEnrollments(nextEnrollments);
    saveEnrollments(nextEnrollments);

    const payment: PaymentRecord = {
      id: generateId('pay'),
      receiptNumber: generateReceiptNumber(),
      userId: currentUser.id,
      courseId: course.id,
      courseTitle: course.title,
      planLabel: plan.label,
      daysAdded: plan.days,
      amount,
      method,
      type: existing ? 'renewal' : 'purchase',
      paidAt: now.toISOString(),
      expiresAtAfter: expiresDate.toISOString(),
    };

    const nextPayments = [payment, ...payments];
    setPayments(nextPayments);
    savePayments(nextPayments);

    showToast(
      existing
        ? `"${course.title}" muddati ${formatDate(expiresDate.toISOString())} gacha uzaytirildi.`
        : `"${course.title}" muvaffaqiyatli sotib olindi!`,
    );

    return payment;
  };

  const handleToggleLesson = (enrollmentId: string, lessonId: string) => {
    const next = enrollments.map((e) => {
      if (e.id !== enrollmentId) return e;
      const exists = e.completedLessonIds.includes(lessonId);
      const completedLessonIds = exists
        ? e.completedLessonIds.filter((id) => id !== lessonId)
        : [...e.completedLessonIds, lessonId];
      return { ...e, completedLessonIds, lastAccessedAt: new Date().toISOString() };
    });
    setEnrollments(next);
    saveEnrollments(next);
  };

  const activePlayerCourse = useMemo(
    () => COURSES.find((c) => c.id === activePlayerCourseId) ?? null,
    [activePlayerCourseId],
  );

  const activePlayerEnrollment = useMemo(
    () =>
      activePlayerCourse && currentUser
        ? enrollments.find(
            (e) => e.userId === currentUser.id && e.courseId === activePlayerCourse.id,
          ) ?? null
        : null,
    [activePlayerCourse, currentUser, enrollments],
  );

  const checkoutExistingEnrollment = useMemo(
    () =>
      checkoutCourse && currentUser
        ? enrollments.find(
            (e) => e.userId === currentUser.id && e.courseId === checkoutCourse.id,
          ) ?? null
        : null,
    [checkoutCourse, currentUser, enrollments],
  );

  const renderCoursesSection = (standalone: boolean) => (
    <section
      id="kurslar"
      className={`mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 ${
        standalone ? 'py-10 lg:py-12' : 'py-16 lg:py-20 border-t border-slate-200'
      }`}
    >
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          {standalone ? (
            <h1 className="font-display text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl text-balance">
              Oʻquv kurslari katalogi
            </h1>
          ) : (
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl text-balance">
              Oʻzingizga mos kursni tanlang
            </h2>
          )}
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Kursni sotib olganingizdan soʻng u shaxsiy kabinetingizda darhol ochiladi va amal
            qilish tugash sanasi hamda qolgan kunlari doimiy koʻrinib turadi.
          </p>
        </div>

        {/* Search input */}
        <div className="relative w-full lg:w-[280px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Kurs qidirish..."
            aria-label="Kurs qidirish"
            className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-10 pr-3.5 text-sm text-[#0F172A] placeholder:text-slate-400 outline-none transition-colors focus:border-[#0B57D0] focus:ring-2 focus:ring-[#0B57D0]/15"
          />
        </div>
      </div>

      {/* Interactive category filter controls */}
      <div className="mt-6 flex items-center gap-1.5 overflow-x-auto pb-1">
        {COURSE_CATEGORIES.map((cat) => {
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`h-9 rounded-lg px-3.5 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 ${
                active
                  ? 'bg-[#0F172A] text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-[#0F172A]'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {filteredCourses.length === 0 ? (
        <div className="mt-8 rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
          <p className="text-sm text-slate-600">
            Qidiruv boʻyicha kurs topilmadi. Boshqa soʻz yoki boʻlimni tanlab koʻring.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setSearchQuery('');
            }}
            className="mt-4 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-[#0F172A] cursor-pointer hover:bg-slate-50"
          >
            Filtrni tozalash
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map((course) => {
            const enrollment = userEnrollments.find((e) => e.courseId === course.id);
            return (
              <CourseCard
                key={course.id}
                course={course}
                enrollment={enrollment}
                onBuyOrRenew={handleBuyOrRenew}
                onOpenCourse={(c) => setActivePlayerCourseId(c.id)}
              />
            );
          })}
        </div>
      )}
    </section>
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F9FC] text-[#0F172A]">
      <Navbar
        activeView={activeView}
        user={currentUser}
        onNavigate={handleNavigate}
        onOpenAuth={handleOpenAuth}
      />

      {/* Toast notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-2.5 rounded-lg border border-emerald-200 bg-white px-4 py-3 text-sm font-medium text-[#0F172A] shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
          <span>{toast}</span>
        </div>
      )}

      <main className="flex-1">
        {activeView === 'home' && (
          <>
            {/* Hero section: balanced 2-column split */}
            <section className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
              <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
                <div className="flex flex-col justify-center lg:col-span-6">
                  <p className="text-sm font-semibold text-[#0B57D0]">
                    Zamonaviy taʼlim va sunʼiy intellekt
                  </p>
                  <h1 className="mt-3 font-display text-[clamp(2.15rem,4vw,3.35rem)] font-bold leading-[1.1] tracking-tight text-[#0F172A] text-balance">
                    Bilim oling, AI ustoz bilan mashq qiling va natijani nazorat qiling
                  </h1>
                  <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600">
                    Amaliy oʻquv kurslarini sotib oling, shaxsiy kabinetingizda har bir kursning
                    qachon tugashini aniq kuzating va 24/7 ishlaydigan sunʼiy intellekt ustozdan
                    oʻzbek tilida yordam oling.
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => handleNavigate('courses')}
                      className="inline-flex h-12 items-center gap-2 rounded-lg bg-[#0B57D0] px-6 text-sm font-semibold text-white whitespace-nowrap cursor-pointer transition-colors hover:bg-[#0842A0]"
                    >
                      <span>Kurslarni koʻrish</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavigate('ai')}
                      className="inline-flex h-12 items-center rounded-lg border border-slate-300 bg-white px-6 text-sm font-semibold text-[#0F172A] whitespace-nowrap cursor-pointer transition-colors hover:bg-slate-50"
                    >
                      AI Ustozga savol berish
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <div className="h-full min-h-[300px] overflow-hidden rounded-xl border border-slate-200 bg-slate-200">
                    {!heroImgFailed ? (
                      <img
                        src={HERO_IMAGE_URL}
                        alt="Bilim AI oʻquv muhitida dars jarayoni"
                        referrerPolicy="no-referrer"
                        onError={() => setHeroImgFailed(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[#0F172A] p-8 text-center text-white">
                        <p className="font-display text-2xl font-bold">
                          Bilim AI — Zamonaviy oʻquv platformasi
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Clean full-width 3-column summary row below hero */}
              <div className="mt-12 grid grid-cols-1 gap-6 border-t border-slate-200 pt-8 sm:grid-cols-3">
                <div>
                  <p className="font-mono text-2xl font-bold tabular-nums text-[#0F172A]">6 ta</p>
                  <p className="mt-1 text-sm text-slate-600">
                    Sunʼiy intellekt, dasturlash, dizayn, marketing va ingliz tili kurslari
                  </p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-bold tabular-nums text-[#0F172A]">
                    Faqat raqam
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    Roʻyxatdan oʻtishda telefon raqami maydoni xatolardan himoyalangan
                  </p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-bold tabular-nums text-[#0F172A]">
                    Aniq sana
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    Kabinetda har bir kursning tugash sanasi va qolgan kunlari doim koʻrinadi
                  </p>
                </div>
              </div>
            </section>

            {/* Featured course catalog */}
            {renderCoursesSection(false)}

            {/* Embedded AI Ustoz section */}
            <section className="border-t border-slate-200 bg-white py-16 lg:py-20">
              <div className="mx-auto grid max-w-[1200px] gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-start lg:px-8">
                <div className="lg:col-span-5">
                  <h2 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl text-balance">
                    Oʻzbek tilida tushuntiradigan Sunʼiy intellekt ustoz
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
                    Qaysi kursdan boshlashni bilmayapsizmi yoki darsdagi biror mavzu murakkab
                    tuyuldimi? Sunʼiy intellekt ustoz sizga mos yoʻnalishni tavsiya qiladi,
                    mavzuni sodda misollar bilan tushuntiradi va shaxsiy oʻqish rejasini tuzib
                    beradi.
                  </p>
                  <div className="mt-6 space-y-3 border-t border-slate-200 pt-6 text-sm text-slate-700">
                    <p>01. Maqsadingizga mos kurs va muddatni tanlashda yordam beradi.</p>
                    <p>02. Har bir kurs ichida oʻsha dars boʻyicha savol-javob qiladi.</p>
                    <p>03. Kabinetdagi sotib olingan kurslaringiz muddatini biladi.</p>
                  </div>
                </div>
                <div className="lg:col-span-7">
                  <AiMentorPanel userContext={userAiContext} />
                </div>
              </div>
            </section>
          </>
        )}

        {activeView === 'courses' && renderCoursesSection(true)}

        {activeView === 'ai' && (
          <section className="mx-auto max-w-[960px] px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
            <div className="mb-6">
              <h1 className="font-display text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
                Sunʼiy intellekt ustoz
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
                Oʻquv kurslari, dars mavzulari yoki shaxsiy kabinetingizdagi muddatlar haqida
                istalgan savolni bering.
              </p>
            </div>
            <AiMentorPanel userContext={userAiContext} />
          </section>
        )}

        {activeView === 'cabinet' && (
          <CabinetView
            user={currentUser}
            courses={COURSES}
            enrollments={enrollments}
            payments={payments}
            allUsers={users}
            onOpenAuth={handleOpenAuth}
            onUpdateProfile={handleUpdateProfile}
            onLogout={handleLogout}
            onOpenCoursePlayer={(course) => setActivePlayerCourseId(course.id)}
            onRenewCourse={handleBuyOrRenew}
            onBrowseCourses={() => handleNavigate('courses')}
          />
        )}
      </main>

      {/* Quiet minimal footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-4 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <p className="font-display font-semibold text-[#0F172A]">Bilim AI</p>
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => handleNavigate('courses')}
              className="hover:text-[#0F172A] cursor-pointer"
            >
              Kurslar
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('ai')}
              className="hover:text-[#0F172A] cursor-pointer"
            >
              AI Ustoz
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('cabinet')}
              className="hover:text-[#0F172A] cursor-pointer"
            >
              Shaxsiy kabinet
            </button>
          </div>
          <p className="text-xs text-slate-500">© {new Date().getFullYear()} Bilim AI</p>
        </div>
      </footer>

      {/* Modals */}
      <AuthModal
        isOpen={authModalOpen}
        initialMode={authMode}
        users={users}
        onClose={() => {
          setAuthModalOpen(false);
          setPendingCheckoutCourse(null);
        }}
        onAuthenticated={handleAuthenticated}
      />

      <CheckoutModal
        course={checkoutCourse}
        existingEnrollment={checkoutExistingEnrollment}
        userPhone={currentUser?.phone ?? ''}
        onClose={() => setCheckoutCourse(null)}
        onConfirmPurchase={handleConfirmPurchase}
        onOpenCabinet={() => handleNavigate('cabinet')}
      />

      <CoursePlayerModal
        course={activePlayerCourse}
        enrollment={activePlayerEnrollment}
        onClose={() => setActivePlayerCourseId(null)}
        onToggleLesson={handleToggleLesson}
        onRenewCourse={handleBuyOrRenew}
      />
    </div>
  );
}
