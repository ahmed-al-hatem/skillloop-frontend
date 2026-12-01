import type { Category } from '@/features/categories';
import type { Skill } from '../schemas/profile.schema';

/** Same ids and icons as the categories mock (features can't import each other's mocks). */
const category = (n: number, icon: string, nameAr: string, nameEn: string): Category => ({
  id: `6b1f0c2e-1a4d-4c8e-9f10-${String(n).padStart(12, '0')}`,
  nameAr,
  nameEn,
  icon,
  isOther: n === 99,
  sortOrder: n,
});

/** Active categories a skill can use (`POST /me/skills` checks `categoryId` against them). */
export const skillCategories: Category[] = [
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

const skillId = (n: number) => `a1c3e5b7-2d4f-4a6c-8e0b-${String(n).padStart(12, '0')}`;
const byIcon = (icon: string) => skillCategories.find((c) => c.icon === icon)!;

/**
 * Skills per member (`GET /me/skills`, also in `GET /users/{id}`). In memory until reload.
 * member@ (same id as the auth mock) offers design and AI, wants to learn languages and
 * calligraphy (an «أخرى» skill, a category suggestion).
 */
export const mockSkills: Record<string, Skill[]> = {
  '3f6c2a9e-8b1d-4c7a-9e2f-1a2b3c4d5e6f': [
    { id: skillId(1), kind: 'OFFER', category: byIcon('design'), customName: null },
    { id: skillId(2), kind: 'OFFER', category: byIcon('ai-services'), customName: null },
    { id: skillId(3), kind: 'LEARN', category: byIcon('languages'), customName: null },
    { id: skillId(4), kind: 'LEARN', category: byIcon('general'), customName: 'الخط العربي' },
  ],
};
