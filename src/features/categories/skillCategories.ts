import type { Category } from './schemas/category.schema';

/**
 * The fixed list of skill categories shown in the site footer, in display order.
 *
 * `slug` is the stable key in the skills page URL: `ROUTES.skills?category=<slug>`.
 * The skills page reads it and preselects the category whose `icon` key equals the slug
 * (see `findCategoryBySlug`). Never rename a slug: old links would stop matching.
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
  { slug: 'general', nameAr: 'مهارات وخدمات عامة' },
] as const;

export type SkillCategorySlug = (typeof SKILL_CATEGORIES)[number]['slug'];

/** Query-string key for the selected category on the skills page. */
export const SKILL_CATEGORY_PARAM = 'category';

/**
 * The API category a footer slug points to. The API has no `slug` field yet, so the slug is
 * matched against `Category.icon` (the backend keeps the same keys). `undefined` when no match.
 */
export function findCategoryBySlug(categories: readonly Category[], slug: string) {
  return categories.find((c) => c.icon === slug);
}
