import { z } from 'zod';
import { listParamsShape } from '@/shared/hooks/useListParams';

/*
 * Copied from the backend's openapi.yaml (tag "Admin: Categories").
 * Fields marked 🟡 are proposed in plan §11.2 and are NOT in the contract yet, so they are
 * `.optional()`: the UI must work without them.
 */

export const SuggestionStatusSchema = z.enum(['PENDING', 'APPROVED', 'MERGED', 'REJECTED']);
export type SuggestionStatus = z.infer<typeof SuggestionStatusSchema>;

/** `Category`. Same shape as the services feature's copy, which does not export it. */
const CategorySchema = z.object({
  id: z.uuid(),
  nameAr: z.string(),
  nameEn: z.string(),
  icon: z.string().nullable(),
  isOther: z.boolean(),
  sortOrder: z.number().int(),
});

/** `UserSummary`. Same shape as the services feature's copy. */
const UserSummarySchema = z.object({
  id: z.uuid(),
  fullName: z.string(),
  photoUrl: z.url().nullable(),
  ratingAvg: z.number(),
  ratingCount: z.number().int(),
});

/** `CategorySuggestion`: one row of `GET /admin/category-suggestions`, also returned by every decision. */
export const CategorySuggestionSchema = z.object({
  id: z.uuid(),
  /** What members typed under «أخرى». */
  name: z.string(),
  normalizedName: z.string(),
  requestCount: z.number().int(),
  status: SuggestionStatusSchema,
  resultCategory: CategorySchema.nullable(),
  reviewedBy: UserSummarySchema.nullable(),
  reviewedAt: z.iso.datetime().nullable(),
  createdAt: z.iso.datetime(),
  /** 🟡 A few of the members' custom names, e.g. «مونتاج ريلز». Hidden when absent. */
  examples: z.array(z.string()).optional(),
});
export type CategorySuggestion = z.infer<typeof CategorySuggestionSchema>;

/**
 * Query of `GET /admin/category-suggestions`, kept in the URL (page only: the screen shows
 * pending suggestions, which is the backend's default `status`).
 */
export const SuggestionListParamsSchema = z.object({ ...listParamsShape });
export type SuggestionListParams = z.infer<typeof SuggestionListParamsSchema>;

export const CATEGORY_NAME_MIN = 2;
export const CATEGORY_NAME_MAX = 50;

const name = (label: string) =>
  z
    .string()
    .trim()
    .min(CATEGORY_NAME_MIN, `${label} حرفان على الأقل`)
    .max(CATEGORY_NAME_MAX, `${label} ${CATEGORY_NAME_MAX} حرفاً كحد أقصى`);

const points = z.number({ error: 'أدخل رقماً' }).int('أدخل رقماً صحيحاً').min(1, 'أكبر من صفر');

/** `ApproveSuggestionRequest`: body of `POST …/{id}/approve`. Creates the new category. */
export const ApproveSuggestionRequestSchema = z
  .object({
    nameAr: name('الاسم بالعربية'),
    nameEn: name('الاسم بالإنجليزية'),
    icon: z.string().nullable().optional(),
    baseRate: points,
    basePoints: points,
    minPoints: points,
    maxPoints: points,
  })
  .refine((c) => c.maxPoints >= c.minPoints, {
    message: 'الحد الأعلى يجب أن يكون أكبر من أو يساوي الحد الأدنى',
    path: ['maxPoints'],
  });
export type ApproveSuggestionRequest = z.infer<typeof ApproveSuggestionRequestSchema>;

/** `MergeSuggestionRequest`: body of `POST …/{id}/merge`. */
export const MergeSuggestionRequestSchema = z.object({
  categoryId: z.uuid('اختر تصنيفاً'),
});
export type MergeSuggestionRequest = z.infer<typeof MergeSuggestionRequestSchema>;
