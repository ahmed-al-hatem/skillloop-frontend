import type { FactIconName } from '../components/FactIcon';
import type { ServiceType } from '../schemas/service.schema';

/** Wizard steps (design `ProfileMe`, «أضف خدمة»). */
export const WIZARD_STEPS = ['النوع', 'التفاصيل', 'السعر'] as const;

/**
 * The two types as the design writes them. «منتج رقمي» is display only (the value stays
 * `DELIVERABLE`), and the price is per session or for the whole product, never per hour
 * (plan §2.1 #7).
 */
export const WIZARD_TYPES: Record<
  ServiceType,
  {
    label: string;
    unit: string;
    sub: string;
    example: string;
    icon: FactIconName;
    titlePlaceholder: string;
    titleHint: string;
    descriptionPlaceholder: string;
  }
> = {
  SESSION: {
    label: 'جلسة',
    unit: 'للجلسة',
    sub: 'وقت مباشر تقضيه مع العضو: درس، استشارة، تدريب.',
    example: 'مثل: درس محادثة، مراجعة كود مباشرة، حصة جيتار',
    icon: 'clock',
    titlePlaceholder: 'مثل: محادثة إنجليزية للمبتدئين',
    titleHint: 'اكتب ما يتعلمه أو يحصل عليه العضو في الجلسة.',
    descriptionPlaceholder: 'ماذا تغطي الجلسة؟ لمن تناسب؟ ماذا يجهّز العضو قبلها؟',
  },
  DELIVERABLE: {
    label: 'منتج رقمي',
    unit: 'للمنتج كاملاً',
    sub: 'عمل تنجزه وتسلّمه للعضو: ملف، تصميم، ترجمة.',
    example: 'مثل: ترجمة مستند، شعار، تدقيق نص',
    icon: 'size',
    titlePlaceholder: 'مثل: ترجمة تقنية من الإنجليزية إلى العربية',
    titleHint: 'اكتب ما يستلمه العضو في النهاية.',
    descriptionPlaceholder:
      'ماذا ستسلّم بالضبط؟ ما الحدود (عدد الكلمات، الصفحات…)؟ ماذا تحتاج من العضو؟',
  },
};
