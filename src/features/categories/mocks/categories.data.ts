import type { Category } from '../schemas/category.schema';

const category = (
  n: number,
  icon: string,
  nameAr: string,
  nameEn: string,
  isOther = false,
): Category => ({
  id: `6b1f0c2e-1a4d-4c8e-9f10-${String(n).padStart(12, '0')}`,
  nameAr,
  nameEn,
  icon,
  isOther,
  sortOrder: n,
});

/**
 * Fake active categories, shaped like `Category` in openapi.yaml.
 * The list and order follow the skills page in Figma. `icon` uses the same keys as the footer
 * links (`SKILL_CATEGORIES` slugs), so `?category=<slug>` links can find their category.
 */
export const mockCategories: Category[] = [
  category(1, 'design', 'التصميم', 'Design'),
  category(2, 'programming', 'البرمجة', 'Programming'),
  category(3, 'languages', 'اللغات', 'Languages'),
  category(4, 'music', 'الموسيقى', 'Music'),
  category(5, 'cooking', 'الطبخ', 'Cooking'),
  category(6, 'business', 'الأعمال', 'Business'),
  category(7, 'digital-marketing', 'التسويق الرقمي', 'Digital marketing'),
  category(8, 'voice-over', 'التعليق الصوتي', 'Voice-over'),
  category(9, 'ai-services', 'ذكاء اصطناعي', 'AI services'),
  category(99, 'general', 'مهارات وخدمات أخرى', 'Other skills and services', true),
];
