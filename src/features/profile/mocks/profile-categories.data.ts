import { people } from '@/mocks/people';
import type { Category } from '@/features/categories';
import type { ProfileCategory } from '../schemas/profile.schema';

/** Same ids and icons as the categories mock (features can't import each other's mocks). */
const category = (n: number, icon: string, nameAr: string, nameEn: string): Category => ({
  id: `6b1f0c2e-1a4d-4c8e-9f10-${String(n).padStart(12, '0')}`,
  nameAr,
  nameEn,
  slug: n === 99 ? 'other' : icon,
  icon,
  isOther: n === 99,
  sortOrder: n,
});

/** Active categories available for profiles (`POST /me/categories` checks `categoryId` against them). */
export const profileCategoryOptions: Category[] = [
  category(1, 'design', 'التصميم', 'Design'),
  category(2, 'programming', 'البرمجة', 'Programming'),
  category(3, 'languages', 'اللغات', 'Languages'),
  category(4, 'music', 'الموسيقى', 'Music'),
  category(5, 'cooking', 'الطبخ', 'Cooking'),
  category(6, 'business', 'الأعمال', 'Business'),
  category(7, 'digital-marketing', 'التسويق الرقمي', 'Digital marketing'),
  category(8, 'voice-over', 'التعليق الصوتي', 'Voice-over'),
  category(9, 'ai-services', 'ذكاء اصطناعي', 'AI services'),
  category(99, 'general', 'مهارات وخدمات أخرى', 'Other skills and services'),
];

const rowId = (n: number) => `a1c3e5b7-2d4f-4a6c-8e0b-${String(n).padStart(12, '0')}`;
const byIcon = (icon: string) => profileCategoryOptions.find((c) => c.icon === icon)!;

/**
 * Profile categories per member (`GET /me/categories`, also in `GET /users/{id}`). In memory until reload.
 * The seeded member (same id as the auth mock) has design, AI, languages and
 * calligraphy (an «أخرى» category, a category suggestion).
 */
export const mockProfileCategories: Record<string, ProfileCategory[]> = {
  [people.member.id]: [
    { id: rowId(1), category: byIcon('design'), customName: null },
    { id: rowId(2), category: byIcon('ai-services'), customName: null },
    { id: rowId(3), category: byIcon('languages'), customName: null },
    { id: rowId(4), category: byIcon('general'), customName: 'الخط العربي' },
  ],
};
