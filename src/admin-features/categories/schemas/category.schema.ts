import { z } from 'zod';

/*
 * Copied from the backend's openapi.yaml (`AdminCategory` = `Category` + pricing, tag
 * "Admin: Categories"). Fields marked 🟡 are proposed in plan §11.2 and are NOT in the contract
 * yet, so they are `.optional()`: the UI must work without them.
 */

const NAME_MIN = 2;
const NAME_MAX = 50;

/** `AdminCategory`: one row of `GET /admin/categories`, also returned by create and update. */
export const CategorySchema = z.object({
  // Category
  id: z.uuid(),
  nameAr: z.string(),
  nameEn: z.string(),
  slug: z.string(),
  icon: z.string().nullable(),
  /** True only for the special «أخرى» category, which can never be deactivated. */
  isOther: z.boolean(),
  sortOrder: z.number().int(),
  // AdminCategory
  /** Session: points per 1 hour at beginner level. */
  baseRate: z.number().int().min(1),
  /** Deliverable: points for a simple job. */
  basePoints: z.number().int().min(1),
  minPoints: z.number().int().min(1),
  maxPoints: z.number().int().min(1),
  isActive: z.boolean(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  // 🟡 Proposed (plan §11.2), not in openapi.yaml yet.
  /** 🟡 Services in this category (shown in the deactivate warning). */
  servicesCount: z.number().int().min(0).optional(),
});
export type Category = z.infer<typeof CategorySchema>;

const name = (label: string) =>
  z
    .string()
    .trim()
    .min(NAME_MIN, `${label} حرفان على الأقل`)
    .max(NAME_MAX, `${label} ${NAME_MAX} حرفاً كحد أقصى`);

const points = z.number({ error: 'أدخل عدد النقاط' }).int('أدخل رقماً صحيحاً').min(1, 'أكبر من صفر');

export const categorySlug = z
  .string()
  .min(2, 'معرّف الرابط حرفان على الأقل')
  .max(50, 'معرّف الرابط 50 حرفاً على الأكثر')
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'استخدم حروفاً إنجليزية صغيرة وأرقاماً وشرطات');
export const categoryIcon = z.enum([
  'design',
  'programming',
  'languages',
  'music',
  'cooking',
  'business',
  'digital-marketing',
  'voice-over',
  'ai-services',
  'general',
]);

export const categoryFields = {
  nameAr: name('الاسم بالعربية'),
  nameEn: name('الاسم بالإنجليزية'),
  icon: categoryIcon.optional(),
  baseRate: points,
  basePoints: points,
  minPoints: points,
  maxPoints: points,
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
};

export const maxNotBelowMin = {
  message: 'الحد الأعلى يجب أن يكون أكبر من أو يساوي الحد الأدنى',
  path: ['maxPoints'],
};

/** `CategoryCreate`: body of `POST /admin/categories`. */
export const CategoryCreateSchema = z
  .object({ ...categoryFields, slug: categorySlug })
  .refine((c) => c.maxPoints >= c.minPoints, maxNotBelowMin);
export type CategoryCreate = z.infer<typeof CategoryCreateSchema>;

/**
 * `CategoryUpdate`: body of `PATCH /admin/categories/{id}`. Send only the fields to change.
 * `isActive: false` is refused for «أخرى».
 */
export const CategoryUpdateSchema = z
  .object(categoryFields)
  .partial()
  .refine(
    (c) => c.minPoints === undefined || c.maxPoints === undefined || c.maxPoints >= c.minPoints,
    maxNotBelowMin,
  );
export type CategoryUpdate = z.infer<typeof CategoryUpdateSchema>;
