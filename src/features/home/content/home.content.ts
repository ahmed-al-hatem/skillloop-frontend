/*
 * Static marketing copy of the home page (from the Figma design). This is page text, not API data:
 * nothing here comes from or imitates a backend response.
 */
import catAiUrl from '../assets/cat-ai.svg';
import catDesignUrl from '../assets/cat-design.svg';
import catLanguagesUrl from '../assets/cat-languages.svg';
import catProgrammingUrl from '../assets/cat-programming.svg';
import stepCreateUrl from '../assets/step-create.svg';
import stepExchangeUrl from '../assets/step-exchange.svg';
import stepFindUrl from '../assets/step-find.svg';
import stepGainUrl from '../assets/step-gain.svg';
import whyAgreementUrl from '../assets/why-agreement.svg';
import whyMatchingUrl from '../assets/why-matching.svg';
import whyPointsUrl from '../assets/why-points.svg';
import whyTrustUrl from '../assets/why-trust.svg';

export type PopularSkill = {
  /** Skills page filter key: opens `ROUTES.skills?category=<slug>`. */
  slug: string;
  name: string;
  iconUrl: string;
};

/**
 * "المهارات الأكثر طلباً" is a fixed marketing choice (the API has no demand data), so it is page
 * content, in reading order (right to left on screen).
 */
export const POPULAR_SKILLS: PopularSkill[] = [
  { slug: 'design', name: 'التصميم', iconUrl: catDesignUrl },
  { slug: 'programming', name: 'البرمجة', iconUrl: catProgrammingUrl },
  { slug: 'languages', name: 'اللغات', iconUrl: catLanguagesUrl },
  { slug: 'ai-services', name: 'الذكاء الاصطناعي', iconUrl: catAiUrl },
];

export type Step = { title: string; iconUrl: string };

/** "How it works", in reading order (right to left on screen). */
export const HOW_IT_WORKS_STEPS: Step[] = [
  { title: 'أنشئ حسابك وأضف مهارتك', iconUrl: stepCreateUrl },
  { title: 'ابحث عن شريك يناسب هدفك', iconUrl: stepFindUrl },
  { title: 'تبادلوا الساعات بالتعليم والتعلم', iconUrl: stepExchangeUrl },
  { title: 'اكسب نقاط ومهارات جديدة', iconUrl: stepGainUrl },
];

export type Benefit = { title: string; description: string; iconUrl: string };

export const BENEFITS: Benefit[] = [
  {
    title: 'تبادل بلا مال عن طريق «بنك النقاط»',
    description: 'كل ساعة بتعلّمها بتنضاف كرصيد نقاط بحسابك، وبتقدر تستخدمها لتتعلم مهارة جديدة',
    iconUrl: whyPointsUrl,
  },
  {
    title: 'اتفاقية واضحة تحفظ حقك ووقتك',
    description: 'قبل بدء أي تبادل، يضمن الطرفين اتفاقية قصيرة تحدد الخدمة المطلوبة.',
    iconUrl: whyAgreementUrl,
  },
  {
    title: 'مطابقة ذكية ومرنة',
    description: 'يقترح لك النظام شركاء يملكون ما تحتاجه ويحتاجون ما تملك.',
    iconUrl: whyMatchingUrl,
  },
  {
    title: 'مجتمع موثوق وشهادات تقوي سيرتك',
    description: 'نظام تقييم متبادل من الأعضاء الموثوقين.',
    iconUrl: whyTrustUrl,
  },
];

export type Faq = { question: string; answer: string };

/** Answers follow the SRS / openapi.yaml rules. Keep them in sync if the rules change. */
export const FAQS: Faq[] = [
  {
    question: 'هل المنصة مجانية بالكامل أم يوجد رسوم خفية؟',
    answer:
      'التبادل على SkillLoop يتم بالنقاط مو بالمال، فما في دفع مالي بين الأعضاء مقابل الخدمات. لما تأكّد بريدك الإلكتروني وتضيف رقم هاتفك بتحصل على نقاط ترحيبية مجانية تبدأ فيها، وبعدها بتكسب نقاط كل ما تقدّم خدمة لغيرك.',
  },
  {
    question: 'هل يجب أن أجد شخصاً يريد مهارتي ويملك ما أحتاجه في نفس الوقت؟',
    answer:
      'لا، مو ضروري. النقاط هي اللي بتربط التبادل: تقدّم خدمة لأي عضو وتكسب نقاط، وتستخدم هالنقاط لتحجز خدمة من شخص تاني. ومع ذلك، قسم «مقترح لك» بيعرض أولاً الأشخاص اللي عندهم اللي تحتاجه ويحتاجون اللي عندك.',
  },
  {
    question: 'كيف تُحسب قيمة الخدمة بالنقاط إذا كانت المهارات مختلفة في الجهد؟',
    answer:
      'كل خدمة إلها سعر بالنقاط. المنصة تقترح سعراً حسب التصنيف، ومدة الجلسة ومستوى خبرة مقدّم الخدمة، أو حسب حجم وصعوبة العمل إذا كانت الخدمة تسليم عمل جاهز. ومقدّم الخدمة يختار السعر ضمن نطاق مسموح، فالجهد الأكبر ياخد نقاط أكثر.',
  },
  {
    question: 'كيف أضمن التزام الطرف الآخر وجودة الخدمة المقدمة؟',
    answer:
      'لما تحجز خدمة تنحجز النقاط، وما توصل لمقدّم الخدمة إلا بعد ما يسلّم وتأكّد أنت الاستلام (أو تلقائياً بعد 72 ساعة من التسليم إذا ما رديت). إذا عندك ملاحظات تقدر تطلب تعديلات، وإذا صار خلاف تقدر تفتح شكوى يحكم فيها فريق الإدارة. وبعد انتهاء التبادل، كل طرف يقيّم الثاني من نجمة لـ 5 نجوم.',
  },
  {
    question: 'هل الجلسات تكون عبر الإنترنت أم وجهاً لوجه؟',
    answer:
      'حسب الخدمة: كل جلسة إلها طريقة واضحة (أونلاين، أو وجهاً لوجه، أو الاثنين) ومكتوبة بصفحة الخدمة. وفي خدمات ثانية عبارة عن تسليم عمل جاهز، مثل تصميم شعار، بمدة تسليم محددة. وبعد ما يقبل مقدّم الخدمة الحجز، تتفقون على التفاصيل عبر واتساب.',
  },
  {
    question: 'كيف يمكنني البدء وأنا لا أمتلك مهارة كافية؟',
    answer:
      'عادي جداً! تقدر تبدأ بمهارة بمهارات بسيطة تتقنها أو أدوات الذكاء الصنعي ومساعدات تنظيمية، ومع الوقت تكتسب خبرة ونقاط جديدة.',
  },
];
