import { mockPriceQuote } from './service-pricing';
import type { Category } from '@/features/categories';
import type { UserSummary } from '@/shared/schemas/user-summary.schema';
import type { Service, ServiceStatus } from '@/features/services';
import { mockCategories } from './categories';
import { daysAgo, people, peopleById, toUserSummary } from './people';

export { mockCategories };
type SessionLevel = NonNullable<Service['level']>;
type SessionMode = NonNullable<Service['mode']>;
type Complexity = NonNullable<Service['complexity']>;
const uuid = (prefix: string, n: number) => `${prefix}-${String(n).padStart(12, '0')}`;
export const serviceId = (n: number) => uuid('c41d8a2f-7e3b-4b9c-a015', n);

const [design, programming, languages, music, cooking, business, marketing, voiceOver, ai, other] =
  mockCategories;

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
    id: serviceId(n),
    ...base,
    ...typeFields,
    customCategoryName: customCategoryName ?? null,
    ratingAvg,
    ratingCount,
    completedCount,
    status: status ?? 'ACTIVE',
    suggestedPoints: mockPriceQuote(typeFields).suggested,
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
    provider: toUserSummary(people.laith),
    pricePoints: 64,
    description:
      'جلسة عملية نتعرّف فيها على أدوات الذكاء الاصطناعي الأكثر فائدة في العمل اليومي: كتابة الرسائل، تلخيص المستندات، وتنظيم المهام. نطبّق كل أداة على مثال من عملك أنت، وتخرج بقائمة أوامر جاهزة للاستخدام.',
    createdAt: daysAgo(146),
    stats: [4.9, 31, 36],
  }),
  session(2, 60, 'INTERMEDIATE', 'ONLINE', {
    title: 'التسويق عبر السوشال ميديا',
    category: marketing,
    provider: toUserSummary(people.nader),
    pricePoints: 80,
    description:
      'نراجع معاً حسابات مشروعك ونضع خطة محتوى لشهر كامل: أنواع المنشورات، أوقات النشر، وطريقة قياس النتائج. مناسبة لأصحاب المشاريع الصغيرة الذين يديرون حساباتهم بأنفسهم.',
    createdAt: daysAgo(143),
    stats: [4.8, 27, 30],
  }),
  deliverable(3, 5, 'MEDIUM', {
    title: 'الرسم الهندسي والمخططات المعمارية',
    category: design,
    provider: toUserSummary(people.mariam),
    pricePoints: 180,
    description:
      'أرسم لك مخططاً معمارياً لمساحة واحدة (غرفة أو مكتب أو محل) بالأبعاد الحقيقية، مع مسقط أفقي وواجهة. أسلّم الملفات بصيغة PDF وملف المصدر.',
    createdAt: daysAgo(140),
    stats: [4.7, 19, 22],
  }),
  session(4, 60, 'BEGINNER', 'ONLINE', {
    title: 'محادثة إنجليزي للمبتدئين',
    category: languages,
    provider: toUserSummary(people.reem),
    pricePoints: 64,
    description:
      'محادثة هادئة بالإنجليزية عن مواقف الحياة اليومية: التعارف، التسوق، السفر. أصحّح أخطاءك بلطف وأعطيك في النهاية قائمة بالكلمات والعبارات التي تحتاج إلى مراجعتها.',
    createdAt: daysAgo(137),
    stats: [4.5, 12, 14],
  }),
  session(5, 60, 'BEGINNER', 'BOTH', {
    title: 'عزف العود للمبتدئين',
    category: music,
    provider: toUserSummary(people.samer),
    pricePoints: 70,
    description:
      'أول خطواتك مع العود: طريقة الإمساك بالريشة، الدوزان، وأول مقام نعزفه معاً. يمكن أن تكون الجلسة أونلاين أو حضورياً في دمشق.',
    createdAt: daysAgo(134),
    stats: [4.2, 6, 7],
  }),
  deliverable(6, 4, 'SIMPLE', {
    title: 'تصميم شعار وهوية بصرية بسيطة',
    category: design,
    provider: toUserSummary(people.mariam),
    pricePoints: 120,
    description:
      'أصمّم لك شعاراً بسيطاً مع لوحة ألوان وخطين مقترحين يناسبان هوية مشروعك. تحصل على تعديلين مجانيين، وأسلّم الملفات بصيغ SVG وPNG جاهزة للطباعة والنشر.',
    createdAt: daysAgo(131),
    stats: [4.8, 15, 17],
  }),
  session(7, 120, 'EXPERT', 'ONLINE', {
    title: 'مقدمة في بايثون وتحليل البيانات',
    category: programming,
    provider: toUserSummary(people.laith),
    pricePoints: 196,
    description:
      'ساعتان نبني فيهما مشروعاً صغيراً بلغة بايثون: نقرأ ملف بيانات حقيقي، ننظّفه، ونستخرج منه رسوماً بيانية واضحة. مناسبة لمن يعرف أساسيات البرمجة ويريد البدء بتحليل البيانات.',
    createdAt: daysAgo(128),
    stats: [4.9, 21, 24],
  }),
  session(8, 120, 'EXPERT', 'ONLINE', {
    title: 'تصميم واجهات المواقع والتطبيقات UI/UX',
    category: design,
    provider: toUserSummary(people.sara),
    pricePoints: 200,
    description:
      'جلسة عملية أراجع فيها معك تصميم واجهتك شاشةً شاشة، ونطبّق مبادئ تجربة المستخدم على مشروعك الحقيقي. ستخرج بقائمة تحسينات مرتّبة حسب الأولوية وملف Figma منظّم.',
    createdAt: daysAgo(125),
    stats: [4.8, 40, 46],
  }),
  deliverable(9, 3, 'SIMPLE', {
    title: 'تصميم منشورات سوشيال ميديا',
    category: design,
    provider: toUserSummary(people.ziad),
    pricePoints: 120,
    description:
      'أصمّم لك 6 منشورات متناسقة مع هوية مشروعك لإنستغرام أو فيسبوك، مع نسخة مناسبة للقصص (Stories). تحصل على ملفات المصدر لتعدّل النصوص لاحقاً بنفسك.',
    createdAt: daysAgo(122),
    stats: [4.6, 15, 18],
  }),
  deliverable(10, 2, 'MEDIUM', {
    title: 'تصميم العروض التقديمية',
    category: design,
    provider: toUserSummary(people.sara),
    pricePoints: 150,
    description:
      'أعيد تصميم عرضك التقديمي حتى 15 شريحة بأسلوب واضح وجذاب، مع رسوم بيانية مبسّطة وأيقونات متناسقة. أسلّم الملف بصيغة PowerPoint وPDF.',
    createdAt: daysAgo(119),
    stats: [4.7, 9, 11],
  }),
  deliverable(11, 7, 'COMPLEX', {
    title: 'تطوير صفحة هبوط متجاوبة لمشروعك',
    category: programming,
    provider: toUserSummary(people.ahmad),
    pricePoints: 220,
    description:
      'أبني لك صفحة هبوط سريعة ومتجاوبة مع الجوال، فيها نموذج تواصل وربط بحسابات التواصل الاجتماعي. أسلّم الكود كاملاً مع شرح مختصر لطريقة نشره.',
    createdAt: daysAgo(116),
    stats: [4.7, 8, 9],
  }),
  session(12, 60, 'EXPERT', 'ONLINE', {
    title: 'مراجعة الكود وتحسين الأداء في React',
    category: programming,
    provider: toUserSummary(people.ahmad),
    pricePoints: 96,
    description:
      'نراجع معاً جزءاً من مشروعك المبني بـ React: تنظيم المكونات، إدارة الحالة، ومشاكل الأداء الشائعة. تخرج بملاحظات مكتوبة يمكنك تطبيقها مباشرة.',
    createdAt: daysAgo(113),
    stats: [4.6, 14, 15],
  }),
  session(13, 60, 'EXPERT', 'ONLINE', {
    title: 'التحضير لاختبار IELTS Speaking',
    category: languages,
    provider: toUserSummary(people.noura),
    pricePoints: 96,
    description:
      'محاكاة كاملة لاختبار المحادثة في IELTS بأقسامه الثلاثة، ثم تقييم تفصيلي لطلاقتك ومفرداتك ونطقك، مع خطة تدريب لأسبوعين قبل الاختبار.',
    createdAt: daysAgo(110),
    stats: [4.9, 18, 20],
  }),
  deliverable(14, 3, 'MEDIUM', {
    title: 'ترجمة مستندات من الإنجليزية إلى العربية',
    category: languages,
    provider: toUserSummary(people.noura),
    pricePoints: 150,
    description:
      'أترجم لك مستنداً حتى 2000 كلمة ترجمة دقيقة بلغة عربية سليمة، مع مراجعة المصطلحات المتخصصة. مناسبة للتقارير والمقالات ومحتوى المواقع.',
    createdAt: daysAgo(107),
    stats: [4.8, 7, 8],
  }),
  session(15, 120, 'INTERMEDIATE', 'IN_PERSON', {
    title: 'الطبخ الصحي للمبتدئين',
    category: cooking,
    provider: toUserSummary(people.mona),
    pricePoints: 160,
    description:
      'نحضّر معاً ثلاث وجبات صحية سريعة تناسب أيام العمل، ونتعلّم طريقة تخطيط قائمة طعام أسبوعية متوازنة بمكونات متوفرة وبسيطة. نلتقي في مطبخي بحلب ونحضّر حصصاً تكفي ليومي عمل.',
    createdAt: daysAgo(104),
    stats: [4.6, 9, 10],
  }),
  session(16, 120, 'BEGINNER', 'IN_PERSON', {
    title: 'تحضير المعجنات الشامية في البيت',
    category: cooking,
    provider: toUserSummary(people.mona),
    pricePoints: 130,
    description:
      'من العجينة إلى الفرن: نحضّر الفطائر والمناقيش خطوة بخطوة، مع أسرار العجينة الطرية وطريقة حفظها في الثلاجة لأيام. نجرّب حشوتين من المطبخ الحلبي ونخبزهما في الجلسة.',
    createdAt: daysAgo(101),
    stats: [4.5, 5, 6],
  }),
  deliverable(17, 10, 'COMPLEX', {
    title: 'كتابة خطة عمل لمشروع ناشئ',
    category: business,
    provider: toUserSummary(people.khaled),
    pricePoints: 225,
    description:
      'أكتب لك خطة عمل مختصرة وواضحة: تحليل السوق، المنافسين، نموذج الإيرادات، وتوقعات مالية لسنة واحدة. مناسبة للتقديم على حاضنات الأعمال أو لعرضها على الشركاء.',
    createdAt: daysAgo(98),
    stats: [4.4, 6, 7],
  }),
  session(18, 60, 'INTERMEDIATE', 'BOTH', {
    title: 'أساسيات ريادة الأعمال',
    category: business,
    provider: toUserSummary(people.khaled),
    pricePoints: 80,
    description:
      'نناقش فكرة مشروعك ونختبرها بأسئلة عملية: من هو العميل؟ ما المشكلة التي تحلها؟ وكيف تبدأ بأقل تكلفة؟ تخرج بخطوات واضحة للأسابيع الأولى.',
    createdAt: daysAgo(95),
    stats: [4.3, 5, 6],
  }),
  deliverable(19, 5, 'MEDIUM', {
    title: 'إدارة حملة إعلانية ممولة',
    category: marketing,
    provider: toUserSummary(people.nader),
    pricePoints: 170,
    description:
      'أجهّز لك حملة إعلانية ممولة على منصة واحدة: تحديد الجمهور، كتابة الإعلانات، وتصميم صورتين. أسلّمك في النهاية تقريراً مبسطاً بالنتائج وتوصيات للحملة التالية.',
    createdAt: daysAgo(92),
    stats: [4.7, 10, 12],
  }),
  deliverable(20, 3, 'MEDIUM', {
    title: 'تعليق صوتي احترافي لفيديو تعريفي',
    category: voiceOver,
    provider: toUserSummary(people.yousef),
    pricePoints: 160,
    description:
      'أسجّل تعليقاً صوتياً بالعربية الفصحى لفيديو حتى دقيقتين، بجودة استوديو وبنبرة تناسب مشروعك. يشمل التسليم تعديلاً واحداً على الأداء.',
    createdAt: daysAgo(89),
    stats: [4.5, 8, 9],
  }),
  session(21, 60, 'INTERMEDIATE', 'ONLINE', {
    title: 'تدريب على الإلقاء والتعليق الصوتي',
    category: voiceOver,
    provider: toUserSummary(people.yousef),
    pricePoints: 80,
    description:
      'تمارين عملية على التنفس ومخارج الحروف وتلوين الصوت. نسجّل نصاً قصيراً ونحلّله معاً حتى تسمع الفرق بنفسك.',
    createdAt: daysAgo(86),
    stats: [4.6, 4, 5],
  }),
  deliverable(22, 6, 'COMPLEX', {
    title: 'بناء مساعد ذكي لخدمة العملاء',
    category: ai,
    provider: toUserSummary(people.laith),
    pricePoints: 228,
    description:
      'أبني لك مساعداً ذكياً يجيب عن أسئلة عملائك الشائعة اعتماداً على معلومات مشروعك، وأربطه بموقعك أو صفحتك. أسلّمك دليلاً بسيطاً لتحديث معلوماته بنفسك.',
    createdAt: daysAgo(83),
    stats: [0, 0, 0],
  }),
  session(23, 60, 'INTERMEDIATE', 'ONLINE', {
    title: 'أساسيات نظرية الموسيقى',
    category: music,
    provider: toUserSummary(people.samer),
    pricePoints: 80,
    description:
      'نفهم معاً السلّم الموسيقي والإيقاع وقراءة النوتة بطريقة مبسطة. نستخدم تمارين سمعية تساعدك على التعرّف على المقامات.',
    createdAt: daysAgo(32),
    stats: [4.1, 3, 3],
  }),
  session(24, 60, 'BEGINNER', 'IN_PERSON', {
    title: 'أساسيات خط الرقعة',
    category: other,
    customCategoryName: 'الخط العربي',
    provider: toUserSummary(people.dana),
    pricePoints: 64,
    description:
      'نتعلّم أدوات الخط العربي وطريقة بري القلم، ثم نكتب حروف خط الرقعة المفردة والمتصلة في لقاء بطرطوس. ستأخذ معك تمارين تكمل بها وحدك في البيت.',
    createdAt: daysAgo(24),
    stats: [0, 0, 0],
  }),
  // member@skillloop.test's own services: two active and one paused.
  deliverable(101, 5, 'MEDIUM', {
    title: 'تصميم شعار وهوية بصرية مختصرة',
    category: design,
    provider: toUserSummary(people.member),
    pricePoints: 155,
    description:
      'أصمّم لك شعاراً بثلاثة مقترحات ودليل ألوان وخطوط مختصراً، ثم أسلّمك ملفات جاهزة للطباعة والشبكات الاجتماعية. نراجع المقترح المختار معاً قبل تجهيزه.',
    createdAt: daysAgo(74),
    stats: [4.9, 9, 12],
  }),
  session(102, 60, 'EXPERT', 'ONLINE', {
    title: 'مراجعة ملف أعمالك في التصميم',
    category: design,
    provider: toUserSummary(people.member),
    pricePoints: 120,
    description:
      'نراجع معاً ملف أعمالك صفحة صفحة: ترتيب المشاريع، طريقة عرضها، وما ينقصه ليجذب العملاء الذين تريدهم. أرسل لك بعدها ملاحظات على مشروعين من اختيارك.',
    createdAt: daysAgo(71),
    stats: [0, 0, 0],
  }),
  session(103, 120, 'INTERMEDIATE', 'BOTH', {
    title: 'ورشة Figma للمبتدئين',
    category: design,
    provider: toUserSummary(people.member),
    pricePoints: 200,
    description:
      'ساعتان نتعلّم فيهما أساسيات Figma: الإطارات، المكوّنات، والتخطيط التلقائي، ونبني معاً شاشة تطبيق كاملة. يمكن إجراء الورشة في عمّان أو عبر الإنترنت.',
    createdAt: daysAgo(68),
    stats: [0, 0, 0],
    status: 'PAUSED',
  }),
  session(25, 120, 'EXPERT', 'IN_PERSON', {
    title: 'الكبة الحلبية بالصينية',
    category: cooking,
    provider: toUserSummary(people.mona),
    pricePoints: 206,
    description:
      'نحضّر الكبة من نقع البرغل إلى خبز الصينية في مطبخي بحلب. تتعلّم ضبط سماكة الطبقات وتعود بوصفتين للحشوة.',
    createdAt: daysAgo(18),
    stats: [0, 0, 0],
  }),
  session(26, 60, 'BEGINNER', 'ONLINE', {
    title: 'ألماني لمواعيد الدوائر في برلين',
    category: languages,
    provider: toUserSummary(people.rana),
    pricePoints: 70,
    description:
      'نتمرّن على حجز موعد وفهم الأسئلة الشائعة في دائرة التسجيل. أرسل لك بعد الجلسة قاموساً صغيراً وعبارات جاهزة.',
    createdAt: daysAgo(67),
    stats: [4.5, 6, 7],
  }),
  deliverable(27, 4, 'MEDIUM', {
    title: 'تدقيق رسالة تقديم بالألمانية',
    category: languages,
    provider: toUserSummary(people.rana),
    pricePoints: 148,
    description:
      'أراجع رسالة تقديم واحدة وأسجّل ملاحظاتي عند التعابير التي تبدو مترجمة حرفياً. تستلم نسخة مصححة وأخرى توضّح التعديلات.',
    createdAt: daysAgo(64),
    stats: [4.75, 4, 5],
  }),
  session(28, 60, 'BEGINNER', 'BOTH', {
    title: 'تركي للتسوّق والمواصلات في إسطنبول',
    category: languages,
    provider: toUserSummary(people.salma),
    pricePoints: 68,
    description:
      'نتدرّب على السؤال عن الاتجاهات وقراءة الأسعار وحجز المواعيد. إذا كنت في إسطنبول يمكن أن نلتقي قرب محطة مترو شيشلي.',
    createdAt: daysAgo(61),
    stats: [4.5, 5, 6],
  }),
  deliverable(29, 3, 'SIMPLE', {
    title: 'إعداد وصف منتجات لمتجر عربي وتركي',
    category: marketing,
    provider: toUserSummary(people.salma),
    pricePoints: 125,
    description:
      'أراجع حتى ثمانية أوصاف وأوحّد المصطلحات والأسلوب بين النسختين. أضيف جدولاً بالمقاسات والألوان ليسهل تحديث القائمة لاحقاً.',
    createdAt: daysAgo(58),
    stats: [4.3, 3, 4],
  }),
  session(30, 60, 'BEGINNER', 'IN_PERSON', {
    title: 'تصوير المنتجات بالجوال في السويداء',
    category: other,
    provider: toUserSummary(people.basel),
    pricePoints: 72,
    description:
      'نختار زاوية إضاءة قرب النافذة ونصوّر منتجاً من ثلاثة اتجاهات. أحضِر هاتفك وقطعة من منتجاتك لتجربة الإعداد بنفسك.',
    createdAt: daysAgo(100),
    stats: [4.6, 5, 6],
    status: 'ACTIVE',
    customCategoryName: 'التصوير',
  }),
  deliverable(31, 4, 'MEDIUM', {
    title: 'تحرير صور لكتالوج منتجات',
    category: design,
    provider: toUserSummary(people.basel),
    pricePoints: 145,
    description:
      'أضبط الإضاءة والألوان وأوحّد خلفيات عشر صور من كتالوجك. تستلم أحجاماً منفصلة للمتجر والمنشورات.',
    createdAt: daysAgo(97),
    stats: [4.3, 3, 4],
  }),
  session(32, 60, 'INTERMEDIATE', 'ONLINE', {
    title: 'تحضير لمقابلة العمل الأولى',
    category: business,
    provider: toUserSummary(people.aya),
    pricePoints: 82,
    description:
      'نجري مقابلة تدريبية على إعلان وظيفي تختاره ونجرّب صياغة أمثلة من خبرتك. أشارك معك ملاحظات حول الإجابات التي تحتاج إلى تفاصيل أكثر.',
    createdAt: daysAgo(94),
    stats: [4.5, 6, 7],
  }),
  deliverable(33, 3, 'SIMPLE', {
    title: 'مراجعة سيرة ذاتية للخريجين',
    category: business,
    provider: toUserSummary(people.aya),
    pricePoints: 125,
    description:
      'أراجع سيرتك بالعربية أو الإنجليزية وأعيد ترتيب المشاريع والتدريب حسب الوظيفة المستهدفة. تستلم ملفاً قابلاً للتعديل مع ملاحظات تشرح التغييرات.',
    createdAt: daysAgo(91),
    stats: [4.7, 5, 5],
  }),
  session(34, 120, 'INTERMEDIATE', 'ONLINE', {
    title: 'بناء واجهة API باستخدام Laravel',
    category: programming,
    provider: toUserSummary(people.yazan),
    pricePoints: 162,
    description:
      'نبني نقطة دخول لكتالوج صغير مع التحقق من المدخلات وترقيم الصفحات. تخرج بمشروع مصغّر تختبره وتكمّل عليه بعد الجلسة.',
    createdAt: daysAgo(88),
    stats: [4.5, 5, 6],
  }),
  deliverable(35, 5, 'MEDIUM', {
    title: 'ربط مخزون متجر بجدول بيانات',
    category: programming,
    provider: toUserSummary(people.yazan),
    pricePoints: 182,
    description:
      'أجهّز استيراد ملف CSV لمخزون متجرك مع تقرير عن الصفوف المكررة أو الناقصة. أضيف نموذجاً صالحاً للاستيراد لتراجع الأعمدة قبل رفعها.',
    createdAt: daysAgo(85),
    stats: [4.5, 3, 4],
  }),
  deliverable(36, 3, 'MEDIUM', {
    title: 'مونتاج حلقة بودكاست عربية',
    category: voiceOver,
    provider: toUserSummary(people.tala),
    pricePoints: 152,
    description:
      'أنظّف الصوت وأرتّب الوقفات لمقابلة حتى أربعين دقيقة. أسلّم نسخة للنشر وملخصاً موجزاً بعلامات زمنية.',
    createdAt: daysAgo(82),
    stats: [4.6, 7, 8],
  }),
  session(37, 60, 'BEGINNER', 'ONLINE', {
    title: 'تسجيل أول مقابلة بودكاست',
    category: voiceOver,
    provider: toUserSummary(people.hassan),
    pricePoints: 74,
    description:
      'نضبط الميكروفون ونجرّب تسجيل افتتاحية ثم نستمع إليها معاً. أشارك قائمة فحص للتسجيل من غرفة عادية.',
    createdAt: daysAgo(13),
    stats: [0, 0, 0],
  }),
  session(38, 60, 'BEGINNER', 'BOTH', {
    title: 'أول أغنية على الغيتار',
    category: music,
    provider: toUserSummary(people.kareem),
    pricePoints: 76,
    description:
      'نتعلّم ثلاثة أوتار ونستخدمها في أغنية تختارها. أرسل لك تسجيلاً بطيئاً للتمرين، والجلسة الحضورية متاحة في عمّان.',
    createdAt: daysAgo(112),
    stats: [4.5, 5, 6],
  }),
  deliverable(39, 4, 'SIMPLE', {
    title: 'توزيع مقطوعة قصيرة للغيتار',
    category: music,
    provider: toUserSummary(people.kareem),
    pricePoints: 128,
    description:
      'أرتّب اللحن على مستوى عزفك وأرفق نوتة مبسّطة مع تسجيل بطيء. أجرّب أن نحافظ على طابع اللحن الأصلي بأوتار يسهل الانتقال بينها.',
    createdAt: daysAgo(73),
    stats: [4.2, 2, 3],
  }),
  session(40, 120, 'BEGINNER', 'IN_PERSON', {
    title: 'تجليد دفتر يدوي في حمص',
    category: other,
    provider: toUserSummary(people.fadi),
    pricePoints: 132,
    description:
      'نطوي الملازم ونخيطها ونقصّ الغلاف من ورق مقوّى. تكمل الجلسة بدفتر صنعتَه بنفسك ويمكنك تكرار الخطوات بأدوات منزلية.',
    createdAt: daysAgo(16),
    stats: [0, 0, 0],
    status: 'ACTIVE',
    customCategoryName: 'الحرف اليدوية',
  }),
  session(41, 60, 'INTERMEDIATE', 'ONLINE', {
    title: 'Excel للمحاسبين في المتاجر الصغيرة',
    category: business,
    provider: toUserSummary(people.khaled),
    pricePoints: 84,
    description:
      'نبني جدول متابعة للنفقات والفواتير ونستخرج منه ملخصاً شهرياً. أحضِر ملفاً خالياً من البيانات الحساسة أو استخدم ملف التمرين الذي أرسله لك.',
    createdAt: daysAgo(17),
    stats: [0, 0, 0],
  }),
  session(42, 120, 'INTERMEDIATE', 'IN_PERSON', {
    title: 'مقامات البياتي والحجاز على العود',
    category: music,
    provider: toUserSummary(people.samer),
    pricePoints: 168,
    description:
      'نقارن بين المقامين من خلال تسجيلات دمشقية قديمة ثم نعزف جملاً قصيرة من كل مقام. اللقاء في دمشق، ومن المفيد أن تحضر عودك لتتدرّب على الدوزان بنفسك.',
    createdAt: daysAgo(18),
    stats: [0, 0, 0],
  }),
  deliverable(43, 3, 'SIMPLE', {
    title: 'بطاقة إهداء بخط عربي يدوي',
    category: other,
    provider: toUserSummary(people.dana),
    pricePoints: 120,
    description:
      'أخطّ عبارة حتى ثماني كلمات بقلم القصب وأجهّزها للطباعة على بطاقة. تختار من مسودتين قبل أن أمسح النسخة النهائية.',
    createdAt: daysAgo(19),
    stats: [0, 0, 0],
    status: 'ACTIVE',
    customCategoryName: 'الخط العربي',
  }),
  deliverable(44, 3, 'SIMPLE', {
    title: 'تحرير فيديو قصير لمتجر منزلي',
    category: other,
    provider: toUserSummary(people.suspended),
    pricePoints: 128,
    description:
      'أرتّب اللقطات التي ترسلها في فيديو عمودي مدته أقل من دقيقة. أضيف عناوين عربية واضحة وأسلمك نسختين للنشر.',
    createdAt: daysAgo(58),
    stats: [4.2, 3, 4],
    status: 'ACTIVE',
    customCategoryName: 'مونتاج الفيديو',
  }),
  session(45, 60, 'BEGINNER', 'ONLINE', {
    title: 'إنجليزي لمكالمات خدمة العملاء',
    category: languages,
    provider: toUserSummary(people.reem),
    pricePoints: 68,
    description:
      'نتدرّب على افتتاح المكالمة والتأكد من تفاصيل الطلب وإنهاء الحديث بلطف. أسجّل لك جملتين أو ثلاثاً لتكرارها قبل مناوبتك التالية.',
    createdAt: daysAgo(21),
    stats: [0, 0, 0],
    status: 'PAUSED',
  }),
  session(46, 60, 'INTERMEDIATE', 'ONLINE', {
    title: 'تخطيط محتوى أسبوعي لمقهى',
    category: marketing,
    provider: toUserSummary(people.mazen),
    pricePoints: 82,
    description:
      'نرتّب أفكار التصوير والقصص بحسب أوقات الزحمة والفعاليات. نكتب معاً نماذج للمنشورات يمكنك استخدامها هذا الأسبوع.',
    createdAt: daysAgo(22),
    stats: [0, 0, 0],
  }),
  session(47, 60, 'INTERMEDIATE', 'ONLINE', {
    title: 'مراجعة دمج Laravel مع React',
    category: programming,
    provider: toUserSummary(people.omar),
    pricePoints: 86,
    description:
      'نتتبّع طلباً حقيقياً من الواجهة إلى قاعدة البيانات ونفحص رسائل الخطأ. أدوّن خطوات لإعادة إنتاج المشكلة ومراجعة الإصلاح بعد الجلسة.',
    createdAt: daysAgo(23),
    stats: [0, 0, 0],
  }),
  session(48, 60, 'EXPERT', 'ONLINE', {
    title: 'مراجعة قابلية الوصول في واجهة عربية',
    category: design,
    provider: toUserSummary(people.sara),
    pricePoints: 101,
    description:
      'نجرّب التنقل بلوحة المفاتيح ونراجع التباين وترتيب القراءة في واجهتك. أرسل لك قائمة بالمشكلات مع أولوية كل تعديل.',
    createdAt: daysAgo(24),
    stats: [0, 0, 0],
  }),
  deliverable(49, 4, 'MEDIUM', {
    title: 'تنظيف تسجيلات دورة صوتية',
    category: voiceOver,
    provider: toUserSummary(people.yousef),
    pricePoints: 168,
    description:
      'أخفّف الضجيج وأوحّد مستوى الصوت لما يصل إلى عشرين دقيقة من التسجيل. أرفق مقطعاً قبل المعالجة وبعدها لتسمع الفارق.',
    createdAt: daysAgo(25),
    stats: [0, 0, 0],
    status: 'ARCHIVED',
  }),
  session(50, 60, 'INTERMEDIATE', 'ONLINE', {
    title: 'قراءة مخطط شقة قبل التجديد',
    category: design,
    provider: toUserSummary(people.mariam),
    pricePoints: 82,
    description:
      'نراجع مخطط شقتك ونحدّد أين تؤثّر حركة الأبواب والأثاث على المساحة. أرسم فوق المخطط اقتراحين مبدئيين لتناقشهما مع المنفّذ.',
    createdAt: daysAgo(26),
    stats: [0, 0, 0],
  }),
];

export function getMockService(n: number): Service {
  const service = mockServices.find(({ id }) => id === serviceId(n));
  if (!service) throw new Error(`Missing mock service ${n}`);
  return service;
}

export const isMockServiceVisible = (service: Service) =>
  service.status === 'ACTIVE' && !peopleById.get(service.provider.id)?.suspended;
