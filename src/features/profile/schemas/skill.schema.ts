import { z } from 'zod';
import { SkillKindSchema } from './profile.schema';

/** At most this many skills of each kind (`limits.max_skills_per_kind`, SRS 5.3). */
export const MAX_SKILLS_PER_KIND = 10;
export const SKILL_NAME_MIN = 2;
export const SKILL_NAME_MAX = 50;

/**
 * `AddSkillRequest` body of `POST /me/skills`. `customName` only with the 'Other' category
 * (required there): it creates or joins a category suggestion (CAT-04). The form checks that
 * rule, since only it knows which category is 'Other'.
 */
export const AddSkillRequestSchema = z.object({
  kind: SkillKindSchema,
  categoryId: z.string().min(1, 'اختر تصنيفاً.'),
  // '' = no name (the form then asks «اكتب اسم المهارة» for «أخرى»; it never sends '').
  customName: z
    .union([
      z.literal(''),
      z
        .string()
        .trim()
        .min(SKILL_NAME_MIN, 'الاسم حرفان على الأقل')
        .max(SKILL_NAME_MAX, `الاسم ${SKILL_NAME_MAX} حرفاً كحد أقصى`),
    ])
    .optional(),
});
export type AddSkillRequest = z.infer<typeof AddSkillRequestSchema>;
