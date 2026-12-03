import type { Category } from '@/features/categories';
import type { UserSummary } from '@/shared/schemas/user-summary.schema';
import type {
  Complexity,
  Service,
  ServiceStatus,
  SessionLevel,
  SessionMode,
} from '../schemas/service.schema';
import adnanPhoto from './assets/provider-adnan.webp';
import linazPhoto from './assets/provider-linaz.webp';
import mohammadPhoto from './assets/provider-mohammad.webp';

/** The API sends absolute photo URLs; Vite gives a path, so make it absolute. */
const absolute = (path: string) => new URL(path, window.location.origin).href;

const uuid = (prefix: string, n: number) => `${prefix}-${String(n).padStart(12, '0')}`;

// Same ids and icon keys as the categories mock, so `?categoryId=` filters match.
const category = (n: number, icon: string, nameAr: string, nameEn: string): Category => ({
  id: uuid('6b1f0c2e-1a4d-4c8e-9f10', n),
  nameAr,
  nameEn,
  slug: n === 99 ? 'other' : icon,
  icon,
  isOther: n === 99,
  sortOrder: n,
});
const design = category(1, 'design', 'التصميم', 'Design');
const programming = category(2, 'programming', 'البرمجة', 'Programming');
const languages = category(3, 'languages', 'اللغات', 'Languages');
const music = category(4, 'music', 'الموسيقى', 'Music');
const cooking = category(5, 'cooking', 'الطبخ', 'Cooking');
const business = category(6, 'business', 'الأعمال', 'Business');
const marketing = category(7, 'digital-marketing', 'التسويق الرقمي', 'Digital marketing');
const voiceOver = category(8, 'voice-over', 'التعليق الصوتي', 'Voice-over');
const ai = category(9, 'ai-services', 'ذكاء اصطناعي', 'AI services');
const other = category(99, 'general', 'مهارات وخدمات أخرى', 'Other skills and services');

/** Every category a service can use (`POST /services` checks `categoryId` against it). */
export const mockCategories: Category[] = [
  design,
  programming,
  languages,
  music,
  cooking,
  business,
  marketing,
  voiceOver,
  ai,
  other,
];

const provider = (
  n: number,
  fullName: string,
  photoUrl: string | null,
  ratingAvg: number,
  ratingCount: number,
  hasVerifiedBadge = false,
): UserSummary => ({
  id: uuid('9a7c3e10-52b4-4f6a-8d21', n),
  fullName,
  photoUrl,
  ratingAvg,
  ratingCount,
  hasVerifiedBadge,
});
const adnan = provider(1, 'عدنان يبرودي', absolute(adnanPhoto), 4.9, 31, true);
const mohammad = provider(2, 'محمد حبش', absolute(mohammadPhoto), 4.8, 27);
const linaz = provider(3, 'ليناز آرت', absolute(linazPhoto), 4.7, 19, true);
const reem = provider(4, 'ريم خليل', null, 4.5, 12);
const samer = provider(5, 'سامر حداد', null, 4.2, 6);
const sara = provider(6, 'سارة العتيبي', null, 4.8, 40, true);
const ziad = provider(7, 'زياد كمال', null, 4.6, 15);
const ahmad = provider(8, 'أحمد الشمري', null, 4.7, 22);
const noura = provider(9, 'نورة القحطاني', null, 4.9, 18, true);
const mona = provider(10, 'منى الزهراني', null, 4.6, 9);
const khaled = provider(11, 'خالد المطيري', null, 4.4, 11);
const yousef = provider(12, 'يوسف الحربي', null, 4.5, 8);
const dana = provider(13, 'دانا سمير', null, 0, 0);
/** member@skillloop.test (same id as the auth mock): owns the services of `GET /me/services`. */
const member: UserSummary = {
  id: '3f6c2a9e-8b1d-4c7a-9e2f-1a2b3c4d5e6f',
  fullName: 'Samer Haddad',
  photoUrl: null,
  ratingAvg: 4.9,
  ratingCount: 12,
  hasVerifiedBadge: true,
};

type Base = {
  title: string;
  category: Category;
  provider: UserSummary;
  pricePoints: number;
  description: string;
  createdAt: string;
  /** [ratingAvg, ratingCount, completedCount] of the service itself. */
  stats: [number, number, number];
  customCategoryName?: string;
  /** ACTIVE unless set. */
  status?: ServiceStatus;
};

function session(
  n: number,
  minutes: 60 | 120,
  level: SessionLevel,
  mode: SessionMode,
  base: Base,
): Service {
  return make(n, base, {
    type: 'SESSION',
    durationMinutes: minutes,
    level,
    mode,
    deliveryDays: null,
    complexity: null,
  });
}

function deliverable(n: number, days: number, complexity: Complexity, base: Base): Service {
  return make(n, base, {
    type: 'DELIVERABLE',
    durationMinutes: null,
    level: null,
    mode: null,
    deliveryDays: days,
    complexity,
  });
}

function make(
  n: number,
  { stats: [ratingAvg, ratingCount, completedCount], customCategoryName, status, ...base }: Base,
  typeFields: Pick<
    Service,
    'type' | 'durationMinutes' | 'level' | 'mode' | 'deliveryDays' | 'complexity'
  >,
): Service {
  return {
    // Same ids as the reviews mock (services 1-7 have reviews there).
    id: uuid('c41d8a2f-7e3b-4b9c-a015', n),
    ...base,
    ...typeFields,
    customCategoryName: customCategoryName ?? null,
    ratingAvg,
    ratingCount,
    completedCount,
    status: status ?? 'ACTIVE',
    suggestedPoints: base.pricePoints,
    updatedAt: base.createdAt,
  };
}

/**
 * Fake services, shaped like `Service` in openapi.yaml (`GET /services` returns the
 * `ServiceCard` part of each). Prices stay inside the SRS ranges (3.3, 6.4):
 * sessions 64–288 points, deliverables 120–360.
 */
export const mockServices: Service[] = [
  session(1, 60, 'BEGINNER', 'ONLINE', {
    title: 'أساسيات استخدام الذكاء الاصطناعي في العمل',
    category: ai,
    provider: adnan,
    pricePoints: 64,
    description:
      'جلسة عملية نتعرّف فيها على أدوات الذكاء الاصطناعي الأكثر فائدة في العمل اليومي: كتابة الرسائل، تلخيص المستندات، وتنظيم المهام. نطبّق كل أداة على مثال من عملك أنت، وتخرج بقائمة أوامر جاهزة للاستخدام.',
    createdAt: '2026-10-02T09:00:00Z',
    stats: [4.9, 31, 36],
  }),
  session(2, 60, 'INTERMEDIATE', 'ONLINE', {
    title: 'التسويق عبر السوشال ميديا',
    category: marketing,
    provider: mohammad,
    pricePoints: 80,
    description:
      'نراجع معاً حسابات مشروعك ونضع خطة محتوى لشهر كامل: أنواع المنشورات، أوقات النشر، وطريقة قياس النتائج. مناسبة لأصحاب المشاريع الصغيرة الذين يديرون حساباتهم بأنفسهم.',
    createdAt: '2026-10-05T12:00:00Z',
    stats: [4.8, 27, 30],
  }),
  deliverable(3, 5, 'MEDIUM', {
    title: 'الرسم الهندسي والمخططات المعمارية',
    category: design,
    provider: linaz,
    pricePoints: 180,
    description:
      'أرسم لك مخططاً معمارياً لمساحة واحدة (غرفة أو مكتب أو محل) بالأبعاد الحقيقية، مع مسقط أفقي وواجهة. أسلّم الملفات بصيغة PDF وملف المصدر.',
    createdAt: '2026-10-08T10:30:00Z',
    stats: [4.7, 19, 22],
  }),
  session(4, 60, 'BEGINNER', 'ONLINE', {
    title: 'محادثة إنجليزي للمبتدئين',
    category: languages,
    provider: reem,
    pricePoints: 64,
    description:
      'محادثة هادئة بالإنجليزية عن مواقف الحياة اليومية: التعارف، التسوق، السفر. أصحّح أخطاءك بلطف وأعطيك في النهاية قائمة بالكلمات والعبارات التي تحتاج إلى مراجعتها.',
    createdAt: '2026-10-11T15:00:00Z',
    stats: [4.5, 12, 14],
  }),
  session(5, 60, 'BEGINNER', 'BOTH', {
    title: 'عزف العود للمبتدئين',
    category: music,
    provider: samer,
    pricePoints: 70,
    description:
      'أول خطواتك مع العود: طريقة الإمساك بالريشة، الدوزان، وأول مقام نعزفه معاً. يمكن أن تكون الجلسة أونلاين أو حضورياً إذا كنا في المدينة نفسها.',
    createdAt: '2026-10-14T17:00:00Z',
    stats: [4.2, 6, 7],
  }),
  deliverable(6, 4, 'SIMPLE', {
    title: 'تصميم شعار وهوية بصرية بسيطة',
    category: design,
    provider: linaz,
    pricePoints: 120,
    description:
      'أصمّم لك شعاراً بسيطاً مع لوحة ألوان وخطين مقترحين يناسبان هوية مشروعك. تحصل على تعديلين مجانيين، وأسلّم الملفات بصيغ SVG وPNG جاهزة للطباعة والنشر.',
    createdAt: '2026-10-17T08:45:00Z',
    stats: [4.8, 15, 17],
  }),
  session(7, 120, 'EXPERT', 'ONLINE', {
    title: 'مقدمة في بايثون وتحليل البيانات',
    category: programming,
    provider: adnan,
    pricePoints: 190,
    description:
      'ساعتان نبني فيهما مشروعاً صغيراً بلغة بايثون: نقرأ ملف بيانات حقيقي، ننظّفه، ونستخرج منه رسوماً بيانية واضحة. مناسبة لمن يعرف أساسيات البرمجة ويريد البدء بتحليل البيانات.',
    createdAt: '2026-10-20T11:00:00Z',
    stats: [4.9, 21, 24],
  }),
  session(8, 120, 'EXPERT', 'ONLINE', {
    title: 'تصميم واجهات المواقع والتطبيقات UI/UX',
    category: design,
    provider: sara,
    pricePoints: 200,
    description:
      'جلسة عملية أراجع فيها معك تصميم واجهتك شاشةً شاشة، ونطبّق مبادئ تجربة المستخدم على مشروعك الحقيقي. ستخرج بقائمة تحسينات مرتّبة حسب الأولوية وملف Figma منظّم.',
    createdAt: '2026-10-23T13:00:00Z',
    stats: [4.8, 40, 46],
  }),
  deliverable(9, 3, 'SIMPLE', {
    title: 'تصميم منشورات سوشيال ميديا',
    category: design,
    provider: ziad,
    pricePoints: 120,
    description:
      'أصمّم لك 6 منشورات متناسقة مع هوية مشروعك لإنستغرام أو فيسبوك، مع نسخة مناسبة للقصص (Stories). تحصل على ملفات المصدر لتعدّل النصوص لاحقاً بنفسك.',
    createdAt: '2026-10-26T09:30:00Z',
    stats: [4.6, 15, 18],
  }),
  deliverable(10, 2, 'MEDIUM', {
    title: 'تصميم العروض التقديمية',
    category: design,
    provider: sara,
    pricePoints: 150,
    description:
      'أعيد تصميم عرضك التقديمي حتى 15 شريحة بأسلوب واضح وجذاب، مع رسوم بيانية مبسّطة وأيقونات متناسقة. أسلّم الملف بصيغة PowerPoint وPDF.',
    createdAt: '2026-10-29T16:15:00Z',
    stats: [4.7, 9, 11],
  }),
  deliverable(11, 7, 'COMPLEX', {
    title: 'تطوير صفحة هبوط متجاوبة لمشروعك',
    category: programming,
    provider: ahmad,
    pricePoints: 260,
    description:
      'أبني لك صفحة هبوط سريعة ومتجاوبة مع الجوال، فيها نموذج تواصل وربط بحسابات التواصل الاجتماعي. أسلّم الكود كاملاً مع شرح مختصر لطريقة نشره.',
    createdAt: '2026-11-01T10:00:00Z',
    stats: [4.7, 8, 9],
  }),
  session(12, 60, 'EXPERT', 'ONLINE', {
    title: 'مراجعة الكود وتحسين الأداء في React',
    category: programming,
    provider: ahmad,
    pricePoints: 96,
    description:
      'نراجع معاً جزءاً من مشروعك المبني بـ React: تنظيم المكونات، إدارة الحالة، ومشاكل الأداء الشائعة. تخرج بملاحظات مكتوبة يمكنك تطبيقها مباشرة.',
    createdAt: '2026-11-03T14:00:00Z',
    stats: [4.6, 14, 15],
  }),
  session(13, 60, 'EXPERT', 'ONLINE', {
    title: 'التحضير لاختبار IELTS Speaking',
    category: languages,
    provider: noura,
    pricePoints: 96,
    description:
      'محاكاة كاملة لاختبار المحادثة في IELTS بأقسامه الثلاثة، ثم تقييم تفصيلي لطلاقتك ومفرداتك ونطقك، مع خطة تدريب لأسبوعين قبل الاختبار.',
    createdAt: '2026-11-05T08:00:00Z',
    stats: [4.9, 18, 20],
  }),
  deliverable(14, 3, 'MEDIUM', {
    title: 'ترجمة مستندات من الإنجليزية إلى العربية',
    category: languages,
    provider: noura,
    pricePoints: 150,
    description:
      'أترجم لك مستنداً حتى 2000 كلمة ترجمة دقيقة بلغة عربية سليمة، مع مراجعة المصطلحات المتخصصة. مناسبة للتقارير والمقالات ومحتوى المواقع.',
    createdAt: '2026-11-07T12:30:00Z',
    stats: [4.8, 7, 8],
  }),
  session(15, 120, 'INTERMEDIATE', 'IN_PERSON', {
    title: 'الطبخ الصحي للمبتدئين',
    category: cooking,
    provider: mona,
    pricePoints: 160,
    description:
      'نحضّر معاً ثلاث وجبات صحية سريعة تناسب أيام العمل، ونتعلّم طريقة تخطيط قائمة طعام أسبوعية متوازنة بمكونات متوفرة وبسيطة.',
    createdAt: '2026-11-09T17:30:00Z',
    stats: [4.6, 9, 10],
  }),
  session(16, 120, 'BEGINNER', 'IN_PERSON', {
    title: 'تحضير المعجنات الشامية في البيت',
    category: cooking,
    provider: mona,
    pricePoints: 130,
    description:
      'من العجينة إلى الفرن: نحضّر الفطائر والمناقيش خطوة بخطوة، مع أسرار العجينة الطرية وطريقة حفظها في الثلاجة لأيام.',
    createdAt: '2026-11-11T16:00:00Z',
    stats: [4.5, 5, 6],
  }),
  deliverable(17, 10, 'COMPLEX', {
    title: 'كتابة خطة عمل لمشروع ناشئ',
    category: business,
    provider: khaled,
    pricePoints: 280,
    description:
      'أكتب لك خطة عمل مختصرة وواضحة: تحليل السوق، المنافسين، نموذج الإيرادات، وتوقعات مالية لسنة واحدة. مناسبة للتقديم على حاضنات الأعمال أو لعرضها على الشركاء.',
    createdAt: '2026-11-13T10:00:00Z',
    stats: [4.4, 6, 7],
  }),
  session(18, 60, 'INTERMEDIATE', 'BOTH', {
    title: 'أساسيات ريادة الأعمال',
    category: business,
    provider: khaled,
    pricePoints: 80,
    description:
      'نناقش فكرة مشروعك ونختبرها بأسئلة عملية: من هو العميل؟ ما المشكلة التي تحلها؟ وكيف تبدأ بأقل تكلفة؟ تخرج بخطوات واضحة للأسابيع الأولى.',
    createdAt: '2026-11-15T13:30:00Z',
    stats: [4.3, 5, 6],
  }),
  deliverable(19, 5, 'MEDIUM', {
    title: 'إدارة حملة إعلانية ممولة',
    category: marketing,
    provider: mohammad,
    pricePoints: 170,
    description:
      'أجهّز لك حملة إعلانية ممولة على منصة واحدة: تحديد الجمهور، كتابة الإعلانات، وتصميم صورتين. أسلّمك في النهاية تقريراً مبسطاً بالنتائج وتوصيات للحملة التالية.',
    createdAt: '2026-11-17T09:00:00Z',
    stats: [4.7, 10, 12],
  }),
  deliverable(20, 3, 'MEDIUM', {
    title: 'تعليق صوتي احترافي لفيديو تعريفي',
    category: voiceOver,
    provider: yousef,
    pricePoints: 160,
    description:
      'أسجّل تعليقاً صوتياً بالعربية الفصحى لفيديو حتى دقيقتين، بجودة استوديو وبنبرة تناسب مشروعك. يشمل التسليم تعديلاً واحداً على الأداء.',
    createdAt: '2026-11-19T11:00:00Z',
    stats: [4.5, 8, 9],
  }),
  session(21, 60, 'INTERMEDIATE', 'ONLINE', {
    title: 'تدريب على الإلقاء والتعليق الصوتي',
    category: voiceOver,
    provider: yousef,
    pricePoints: 80,
    description:
      'تمارين عملية على التنفس ومخارج الحروف وتلوين الصوت، ثم نسجّل نصاً قصيراً ونحلّله معاً حتى تسمع الفرق بنفسك.',
    createdAt: '2026-11-21T18:00:00Z',
    stats: [4.6, 4, 5],
  }),
  deliverable(22, 6, 'COMPLEX', {
    title: 'بناء مساعد ذكي لخدمة العملاء',
    category: ai,
    provider: adnan,
    pricePoints: 240,
    description:
      'أبني لك مساعداً ذكياً يجيب عن أسئلة عملائك الشائعة اعتماداً على معلومات مشروعك، وأربطه بموقعك أو صفحتك. أسلّمك دليلاً بسيطاً لتحديث معلوماته بنفسك.',
    createdAt: '2026-11-24T10:00:00Z',
    stats: [0, 0, 0],
  }),
  session(23, 60, 'INTERMEDIATE', 'ONLINE', {
    title: 'أساسيات نظرية الموسيقى',
    category: music,
    provider: samer,
    pricePoints: 80,
    description:
      'نفهم معاً السلّم الموسيقي والإيقاع وقراءة النوتة بطريقة مبسطة، مع تمارين سمعية تساعدك على التعرّف على المقامات.',
    createdAt: '2026-11-26T15:00:00Z',
    stats: [4.1, 3, 3],
  }),
  session(24, 60, 'BEGINNER', 'IN_PERSON', {
    title: 'أساسيات خط الرقعة',
    category: other,
    customCategoryName: 'الخط العربي',
    provider: dana,
    pricePoints: 64,
    description:
      'نتعلّم أدوات الخط العربي وطريقة بري القلم، ثم نكتب حروف خط الرقعة المفردة والمتصلة مع تمارين تكمل بها وحدك في البيت.',
    createdAt: '2026-11-28T12:00:00Z',
    stats: [0, 0, 0],
  }),
  // member@skillloop.test's own services: one per status, so «خدماتي» shows each case.
  deliverable(101, 5, 'MEDIUM', {
    title: 'تصميم شعار وهوية بصرية مختصرة',
    category: design,
    provider: member,
    pricePoints: 155,
    description:
      'أصمّم لك شعاراً بثلاثة مقترحات ودليل ألوان وخطوط مختصراً، مع ملفات جاهزة للطباعة والشبكات الاجتماعية.',
    createdAt: '2026-11-05T10:00:00Z',
    stats: [4.9, 12, 12],
  }),
  session(102, 60, 'EXPERT', 'ONLINE', {
    title: 'مراجعة ملف أعمالك في التصميم',
    category: design,
    provider: member,
    pricePoints: 120,
    description:
      'نراجع معاً ملف أعمالك صفحة صفحة: ترتيب المشاريع، طريقة عرضها، وما ينقصه ليجذب العملاء الذين تريدهم.',
    createdAt: '2026-11-12T14:00:00Z',
    stats: [0, 0, 0],
  }),
  session(103, 120, 'INTERMEDIATE', 'BOTH', {
    title: 'ورشة Figma للمبتدئين',
    category: design,
    provider: member,
    pricePoints: 200,
    description:
      'ساعتان نتعلّم فيهما أساسيات Figma: الإطارات، المكوّنات، والتخطيط التلقائي، ونبني معاً شاشة تطبيق كاملة.',
    createdAt: '2026-11-15T09:00:00Z',
    stats: [0, 0, 0],
    status: 'PAUSED',
  }),
  deliverable(104, 3, 'SIMPLE', {
    title: 'تصميم منشورات لوسائل التواصل',
    category: design,
    provider: member,
    pricePoints: 120,
    description: 'خمسة تصاميم منشورات بمقاسات إنستغرام وفيسبوك بهوية مشروعك، مع ملف قابل للتعديل.',
    createdAt: '2026-11-02T08:00:00Z',
    stats: [4.5, 2, 2],
    status: 'ARCHIVED',
  }),
];
