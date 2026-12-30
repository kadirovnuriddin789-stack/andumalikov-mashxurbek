import type { Course, DurationPlan } from '../types';

export const HERO_IMAGE_URL = '/src/assets/images/hero_learning_studio_1798609187860.jpg';

export const DURATION_PLANS: DurationPlan[] = [
  { id: '1m', label: '1 oy (30 kun)', months: 1, days: 30, discountPercent: 0 },
  { id: '3m', label: '3 oy (90 kun)', months: 3, days: 90, discountPercent: 10 },
  { id: '6m', label: '6 oy (180 kun)', months: 6, days: 180, discountPercent: 18 },
  { id: '12m', label: '12 oy (365 kun)', months: 12, days: 365, discountPercent: 25 },
];

export const COURSE_CATEGORIES = [
  { id: 'all', label: 'Barcha kurslar' },
  { id: 'ai', label: 'Sunʼiy intellekt' },
  { id: 'programming', label: 'Dasturlash' },
  { id: 'design', label: 'Dizayn' },
  { id: 'marketing', label: 'Marketing' },
  { id: 'language', label: 'Til' },
] as const;

export const COURSES: Course[] = [
  {
    id: 'ai-foundations',
    title: 'Sunʼiy intellekt asoslari va Prompt Engineering',
    subtitle: 'Kundalik ish va biznesni AI yordamida tezlashtiring',
    category: 'ai',
    categoryLabel: 'Sunʼiy intellekt',
    level: 'Boshlangʻich',
    instructor: 'Azizbek Karimov',
    instructorRole: 'AI muhandis',
    monthlyPrice: 290000,
    lessonsCount: 16,
    totalHours: 14,
    studentsCount: 1240,
    imageUrl: '/src/assets/images/course_ai_basics_1798609187354.jpg',
    description:
      'Sunʼiy intellekt vositalari qanday ishlashini tushunib, matn, tahlil, taqdimot va kundalik jarayonlarni avtomatlashtirishni noldan oʻrganasiz.',
    highlights: [
      'Toʻgʻri va aniq prompt yozish formulalari',
      'Hujjatlar, jadvallar va xatlarni AI bilan tayyorlash',
      'Oʻz sohaga mos AI yordamchi ssenariylari tuzish',
      'Xavfsizlik va faktlarni tekshirish amaliyoti',
    ],
    lessons: [
      {
        id: 'ai-1',
        title: '1-dars. Sunʼiy intellekt qanday ishlaydi?',
        durationMin: 28,
        summary: 'Katta til modellari (LLM), tokenlar va kontekst oynasi tushunchasi.',
        content:
          'Zamonaviy sunʼiy intellekt matnni soʻzma-soʻz emas, balki kichik boʻlaklar — tokenlar orqali qayta ishlaydi. Savolingiz qanchalik aniq kontekst, maqsad va kutilayotgan format bilan berilsa, javob shunchalik sifatli chiqadi.',
        practiceTask:
          'AI ustozga oʻz kasbingiz yoki oʻqishingiz haqida 2 gap yozib, sizga 3 ta amaliy foydalanish yoʻlini tavsiya qilishini soʻrang.',
      },
      {
        id: 'ai-2',
        title: '2-dars. Samarali prompt formulasi (Rol + Vazifa + Format)',
        durationMin: 35,
        summary: 'Chalkash javoblardan qochish va bir urinishda kerakli natija olish.',
        content:
          'Kuchli prompt uchta asosiy qismdan iborat: 1) Rol (masalan, "tajribali marketolog"), 2) Aniq vazifa va cheklovlar (Auditoriya, maqsad, hajm), 3) Natija formati (jadval, roʻyxat yoki qisqa xulosa).',
        practiceTask:
          'Shu formula asosida kichik biznes uchun haftalik kontent reja tuzib beradigan prompt yozing va AI ustozda sinab koʻring.',
      },
      {
        id: 'ai-3',
        title: '3-dars. Biznes va oʻqishda avtomatlashtirish',
        durationMin: 40,
        summary: 'Hisobotlarni qisqartirish, gʻoyalar generatsiyasi va maʼlumot tahlili.',
        content:
          'AI yordamida katta matnlarni 1 daqiqada konspekt qilish, murakkab mavzularni 10 yoshli bolaga tushunarli tilda qayta tushuntirtirish va jadval koʻrinishidagi savdo tahlillarini olish mumkin.',
        practiceTask:
          'Biror murakkab atamani tanlab, AI ustozdan uni oddiy hayotiy misol bilan tushuntirib berishini soʻrang.',
      },
      {
        id: 'ai-4',
        title: '4-dars. Yakuniy loyiha va natijalarni tekshirish',
        durationMin: 45,
        summary: 'Gallyutsinatsiyalarni aniqlash va oʻz shaxsiy AI ish oqimingizni yigʻish.',
        content:
          'Har qanday AI javobidagi raqamlar, sanalar va huquqiy maʼlumotlarni ishonchli manba bilan solishtirish zarur. Shaxsiy prompt kutubxonasini yuritish vaqtingizni har kuni 1–2 soatga tejaydi.',
        practiceTask:
          'Oʻzingiz eng koʻp bajaradigan 3 ta vazifa uchun tayyor prompt shabloni tuzing.',
      },
    ],
  },
  {
    id: 'python-dev',
    title: 'Python dasturlash — Noldan amaliy loyihagacha',
    subtitle: 'Algoritmlar, Telegram bot va server asoslari',
    category: 'programming',
    categoryLabel: 'Dasturlash',
    level: 'Boshlangʻich',
    instructor: 'Jasur Toshmatov',
    instructorRole: 'Senior Backend dasturchi',
    monthlyPrice: 350000,
    lessonsCount: 24,
    totalHours: 28,
    studentsCount: 980,
    imageUrl: '/src/assets/images/course_python_code_1798609188483.jpg',
    description:
      'Dasturlash mantiqidan boshlab, maʼlumotlar tuzilmasi, fayllar bilan ishlash, API integratsiyasi va real Telegram bot yaratishni oʻrganasiz.',
    highlights: [
      'Oʻzgaruvchilar, shart operatorlari va sikllar',
      'Funksiyalar, modullar va obyektga yoʻnaltirilgan dasturlash',
      'JSON, REST API va maʼlumotlar bazasi bilan ishlash',
      'Portfolio uchun 3 ta tayyor loyiha',
    ],
    lessons: [
      {
        id: 'py-1',
        title: '1-dars. Python muhiti va birinchi dastur',
        durationMin: 30,
        summary: 'Oʻzgaruvchilar, maʼlumot turlari (str, int, float, bool) va print/input.',
        content:
          'Python oʻqishga eng oson tillardan biridir. Oʻzgaruvchilarga aniq va tushunarli nom berish, foydalanuvchidan maʼlumot olish va uni toʻgʻri turga oʻtkazish (masalan, int()) dasturlashning birinchi qadamidir.',
        practiceTask:
          'AI ustozdan Python tilida foydalanuvchi tugʻilgan yilini soʻrab, yoshini hisoblaydigan sodda dastur kodini tahlil qilishni soʻrang.',
      },
      {
        id: 'py-2',
        title: '2-dars. Shartlar va sikllar bilan ishlash',
        durationMin: 42,
        summary: 'if/elif/else mantiqi, for va while sikllari, xatolardan himoya.',
        content:
          'Shart operatorlari dasturga qaror qabul qilish imkonini beradi. Roʻyxatdagi barcha elementlarni birma-bir tekshirish uchun for sikli, aniq shart bajarilguncha takrorlash uchun while sikli ishlatiladi.',
        practiceTask:
          'AI ustoz yordamida faqat raqamlardan iborat telefon raqamini tekshiradigan kichik Python funksiyasini yozing.',
      },
      {
        id: 'py-3',
        title: '3-dars. Funksiyalar va maʼlumotlar tuzilmasi',
        durationMin: 50,
        summary: 'list, dict, tuple, set va qayta foydalaniladigan funksiyalar.',
        content:
          'Dict (lugʻat) — foydalanuvchi profili, kurs narxi va tugash sanasi kabi tuzilgan maʼlumotlarni saqlash uchun eng qulay tuzilmadir. Funksiyalar esa kodni tartibli va qisqa saqlaydi.',
        practiceTask:
          '3 ta kurs nomi va narxini dict koʻrinishida saqlab, jami summani hisoblaydigan kod yozing.',
      },
      {
        id: 'py-4',
        title: '4-dars. API va kichik loyiha',
        durationMin: 55,
        summary: 'Tashqi serverdan JSON maʼlumot olish va Telegram bot mantigʻi.',
        content:
          'Zamonaviy ilovalar API orqali maʼlumot almashadi. requests kutubxonasi yordamida valyuta kursi yoki ob-havo maʼlumotini olib, foydalanuvchiga qulay koʻrinishda yuborishni koʻrib chiqamiz.',
        practiceTask:
          'AI ustozdan Telegram botda buyurtma qabul qilish bosqichlarini tushuntirib berishini soʻrang.',
      },
    ],
  },
  {
    id: 'ui-ux-web',
    title: 'Zamonaviy UI/UX va Web-dizayn',
    subtitle: 'Qulay interfeys, dizayn tizimi va Figma amaliyoti',
    category: 'design',
    categoryLabel: 'Dizayn',
    level: 'Oʻrta',
    instructor: 'Dilnoza Rahimova',
    instructorRole: 'Lead Product Designer',
    monthlyPrice: 320000,
    lessonsCount: 18,
    totalHours: 19,
    studentsCount: 640,
    imageUrl: '/src/assets/images/course_web_design_1798609188438.jpg',
    description:
      'Veb-sayt va mobil ilovalarni foydalanuvchiga qulay, tushunarli va chiroyli qilib loyihalash, prototiplash va dasturchilarga topshirishni oʻrganasiz.',
    highlights: [
      'UX tadqiqot va foydalanuvchi oqimi (User Flow)',
      'Auto Layout, komponentlar va dizayn tizimlari',
      'Ranglar kontrasti va tipografika iyerarxiyasi',
      'Mobil va kompyuter ekranlari uchun moslashuvchan dizayn',
    ],
    lessons: [
      {
        id: 'ui-1',
        title: '1-dars. Foydalanuvchi ehtiyojini tushunish',
        durationMin: 32,
        summary: 'Interfeys nafaqat chiroyli, balki birinchi soniyadanoq tushunarli boʻlishi kerak.',
        content:
          'Har bir ekran bitta asosiy maqsadga xizmat qilishi lozim. Keraksiz bezaklar va haddan tashqari koʻp tugmalar foydalanuvchini chalgʻitadi. Aniq sarlavha va tartibli boʻshliq ishonch uygʻotadi.',
        practiceTask:
          'AI ustoz bilan birga yangi kurs platformasining bosh sahifasida qanday boʻlimlar boʻlishi kerakligini muhokama qiling.',
      },
      {
        id: 'ui-2',
        title: '2-dars. Tipografika va grid tizimi',
        durationMin: 38,
        summary: 'Oʻqilishi oson shrift juftligi va 8px oʻlcham qadami.',
        content:
          'Sarlavha va oddiy matn orasida aniq oʻlcham va vazn farqi boʻlishi shart. 8 piksel qadamli grid elementlarning barcha ekranlarda bir tekis turishini taʼminlaydi.',
        practiceTask:
          'Bitta kartochka uchun sarlavha, qisqa tavsif va narxning optimal shrift oʻlchamlarini tanlang.',
      },
      {
        id: 'ui-3',
        title: '3-dars. Komponentlar va holatlar',
        durationMin: 44,
        summary: 'Hover, focus, xato va boʻsh ekran holatlarini loyihalash.',
        content:
          'Haqiqiy mahsulot dizayni faqat ideal ekranlardan iborat emas. Maʼlumot yuklanayotganda, notoʻgʻri kiritilganda yoki roʻyxat boʻsh boʻlganda foydalanuvchi nima koʻrishini oldindan oʻylash muhim.',
        practiceTask:
          'Telefon raqam kiritish maydoni uchun toʻgʻri va xato holat matnlarini yozing.',
      },
    ],
  },
  {
    id: 'digital-marketing',
    title: 'Digital Marketing va SMM strategiyasi',
    subtitle: 'Reklama tahlili, kontent va savdoni oshirish',
    category: 'marketing',
    categoryLabel: 'Marketing',
    level: 'Boshlangʻich',
    instructor: 'Sardor Alimov',
    instructorRole: 'Marketing direktori',
    monthlyPrice: 260000,
    lessonsCount: 15,
    totalHours: 12,
    studentsCount: 890,
    imageUrl: '/src/assets/images/course_digital_marketing_1798609188974.jpg',
    description:
      'Mahsulot va xizmatlarni ijtimoiy tarmoqlarda toʻgʻri targʻib qilish, mijozlar oqimini oʻlchash va reklama byudjetini samarali boshqarishni oʻrganasiz.',
    highlights: [
      'Maqsadli auditoriya (Persona) tuzish',
      'Sotuvchi matn va kontent-reja ishlab chiqish',
      'Target reklama va konversiya koʻrsatkichlari',
      'Tahlil jadvali va ROI hisob-kitobi',
    ],
    lessons: [
      {
        id: 'dm-1',
        title: '1-dars. Bozor va auditoriyani oʻrganish',
        durationMin: 26,
        summary: 'Kim uchun, qaysi muammoni hal qiluvchi taklif bermoqdamiz?',
        content:
          'Samarali reklama har doim aniq mijoz ogʻrigʻidan boshlanadi. "Hamma uchun" qilingan reklama koʻpincha hech kimni qiziqtirmaydi.',
        practiceTask:
          'AI ustoz yordamida oʻquv markazi uchun 2 xil mijoz portretini tuzing.',
      },
      {
        id: 'dm-2',
        title: '2-dars. Kontent voronkasi va taklif yozish',
        durationMin: 34,
        summary: 'Qiziqish uygʻotish, ishonch qozonish va xaridga undash bosqichlari.',
        content:
          'Mijoz birinchi marta koʻrganda sotib olmasligi tabiiy. Foydali maslahatlar, natija misollari va aniq kafolatlar ishonch shakllantiradi.',
        practiceTask:
          'Yangi kurs haqida 100 soʻzli ishonchli taklif matni yozib, AI ustozdan tahrir soʻrang.',
      },
      {
        id: 'dm-3',
        title: '3-dars. Natijalarni raqamlar bilan tahlil qilish',
        durationMin: 36,
        summary: 'CTR, CPL, konversiya va xarid narxini hisoblash.',
        content:
          'Layklar emas, haqiqiy murojaatlar va sotuvlar muhim. Qaysi eʼlon arzonroq va sifatliroq mijoz olib kelganini doimiy oʻlchash reklama xarajatini tejaydi.',
        practiceTask:
          'Agar 1 000 000 soʻm reklamadan 50 ta murojaat va 5 ta sotuv kelsa, bitta mijoz narxi qanchaga tushishini hisoblang.',
      },
    ],
  },
  {
    id: 'graphic-design',
    title: 'Grafik dizayn va vizual brending',
    subtitle: 'Logotip, rang uygʻunligi va bosma/raqamli materiallar',
    category: 'design',
    categoryLabel: 'Dizayn',
    level: 'Boshlangʻich',
    instructor: 'Kamola Yusupova',
    instructorRole: 'Art-direktor',
    monthlyPrice: 280000,
    lessonsCount: 14,
    totalHours: 16,
    studentsCount: 520,
    imageUrl: '/src/assets/images/course_graphic_design_1798609188424.jpg',
    description:
      'Brend uslubi (aydentika), rang nazariyasi, plakatlar va ijtimoiy tarmoq vizuallarini professional darajada tayyorlash koʻnikmasini egallaysiz.',
    highlights: [
      'Ranglar psixologiyasi va uygʻun palitra tanlash',
      'Kompozitsiya va vizual muvozanat qoidalari',
      'Logotip va brendbuk yaratish bosqichlari',
      'Tayyor fayllarni chop etish va veb uchun eksport qilish',
    ],
    lessons: [
      {
        id: 'gd-1',
        title: '1-dars. Kompozitsiya va muvozanat',
        durationMin: 29,
        summary: 'Diqqat markazini yaratish va boʻsh joydan unumli foydalanish.',
        content:
          'Yaxshi dizayn hamma joyi toʻldirilgan rasm emas. Koʻz dam olishi uchun boʻsh joy (negativ space) kerak boʻladi; shunda asosiy gʻoya darhol oʻqiladi.',
        practiceTask:
          'AI ustozdan minimalistik taʼlim brendi uchun 3 ta rang juftligi taklif qilishini soʻrang.',
      },
      {
        id: 'gd-2',
        title: '2-dars. Brend identifikatsiyasi',
        durationMin: 37,
        summary: 'Logotip, shrift va qoʻshimcha grafik unsurlarning birligi.',
        content:
          'Kompaniya sayti, Telegram kanali va bosma vizitkasi bir xil uslubda boʻlsa, odamlar uni darhol eslab qoladi.',
        practiceTask:
          'Oʻzingiz oʻylab topgan brend uchun shior va vizual kayfiyat tavsifini yozing.',
      },
    ],
  },
  {
    id: 'english-it',
    title: 'IT va zamonaviy kasblar uchun Ingliz tili',
    subtitle: 'Texnik matnlar, suhbat va ish yozishmalari',
    category: 'language',
    categoryLabel: 'Til',
    level: 'Boshlangʻich–Oʻrta',
    instructor: 'Nilufar Sobirova',
    instructorRole: 'Xalqaro til murabbiyi',
    monthlyPrice: 220000,
    lessonsCount: 20,
    totalHours: 18,
    studentsCount: 1120,
    accentTone: 'bg-[#0F172A]',
    description:
      'Dasturlash hujjatlarini oʻqish, chet el mijozlari bilan xat yozishish va ish intervyularidan ishonch bilan oʻtish uchun amaliy ingliz tili.',
    highlights: [
      'Eng koʻp ishlatiladigan 400+ IT va biznes atamalari',
      'Email va mijoz bilan muloqot shablonlari',
      'Ish suhbatiga tayyorgarlik va oʻzini tanishtirish',
      'AI ustoz bilan real vaqtda yozma suhbat mashqi',
    ],
    lessons: [
      {
        id: 'en-1',
        title: '1-dars. Oʻzini professional tanishtirish',
        durationMin: 25,
        summary: 'Intervyu va jamoa yigʻilishida oʻzingiz haqingizda ishonchli gapirish.',
        content:
          'Qisqa tanishuv 3 qismdan iborat: hozir nima qilishingiz, asosiy tajribangiz va kelajakdagi maqsadingiz. Uzun grammatik qoidalardan koʻra tabiiy iboralar muhimroq.',
        practiceTask:
          'AI ustozga ingliz tilida 3 gapli tanishuv yozib, xatolarini tuzatishini soʻrang.',
      },
      {
        id: 'en-2',
        title: '2-dars. Rasmiy yozishmalar va vazifa muhokamasi',
        durationMin: 31,
        summary: 'Mijozga muddat, narx va natija haqida aniq va xushmuomala xat yozish.',
        content:
          'Xat boshida maqsadni aniq yozing, oʻrtasida muhim tafsilotlarni roʻyxat qiling, oxirida esa keyingi qadamni koʻrsating.',
        practiceTask:
          'AI ustoz bilan mijozdan loyiha muddatini 2 kunga uzaytirishni soʻrab xat mashq qiling.',
      },
    ],
  },
];
