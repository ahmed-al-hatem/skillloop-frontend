import type { Category } from './schemas/category.schema';

/**
 * The fixed list of skill categories shown in the site footer, in display order.
 *
 * `slug` is the stable key in the skills page URL: `ROUTES.skills?category=<slug>`.
 * The skills page uses it to select the matching API category.
 */
export const SKILL_CATEGORIES = [
  { slug: 'languages', nameAr: 'تعلم اللغات' },
  { slug: 'cooking', nameAr: 'فنون الطبخ' },
  { slug: 'programming', nameAr: 'خدمات البرمجة' },
  { slug: 'digital-marketing', nameAr: 'التسويق الرقمي' },
  { slug: 'design', nameAr: 'خدمات التصميم' },
  { slug: 'music', nameAr: 'الموسيقى' },
  { slug: 'business', nameAr: 'مهارات الأعمال' },
  { slug: 'voice-over', nameAr: 'التعليق الصوتي' },
  { slug: 'ai-services', nameAr: 'خدمات بالذكاء الاصطناعي' },
  { slug: 'other', nameAr: 'مهارات وخدمات عامة' },
] as const;

export type SkillCategorySlug = (typeof SKILL_CATEGORIES)[number]['slug'];

/** Query-string key for the selected category on the skills page. */
export const SKILL_CATEGORY_PARAM = 'category';

/** Preserve previously shared links for the Other category. */
export function findCategoryBySlug(categories: readonly Category[], slug: string) {
  return (
    categories.find((c) => c.slug === slug) ??
    (slug === 'general' ? categories.find((c) => c.isOther) : undefined)
  );
}
