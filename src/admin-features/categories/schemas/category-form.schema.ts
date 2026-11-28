import { z } from 'zod';
import {
  categoryFields,
  maxNotBelowMin,
  type Category,
  type CategoryCreate,
  type CategoryUpdate,
} from './category.schema';

/**
 * The drawer form: the contract's `CategoryCreate` fields an admin edits. `icon` is a text input,
 * so it is a string here (empty = no icon) and becomes `null` in the request body.
 */
export const CategoryFormSchema = z
  .object({
    nameAr: categoryFields.nameAr,
    nameEn: categoryFields.nameEn,
    icon: z.string().trim(),
    baseRate: categoryFields.baseRate,
    basePoints: categoryFields.basePoints,
    minPoints: categoryFields.minPoints,
    maxPoints: categoryFields.maxPoints,
  })
  .refine((c) => c.maxPoints >= c.minPoints, maxNotBelowMin);
export type CategoryFormInput = z.input<typeof CategoryFormSchema>;
export type CategoryFormValues = z.output<typeof CategoryFormSchema>;
export type CategoryFormField = keyof CategoryFormValues;

export const CATEGORY_FORM_FIELDS = [
  'nameAr',
  'nameEn',
  'icon',
  'baseRate',
  'basePoints',
  'minPoints',
  'maxPoints',
] as const satisfies readonly CategoryFormField[];

export function toFormValues(category: Category | null): Partial<CategoryFormInput> {
  if (!category) return { nameAr: '', nameEn: '', icon: '' };
  const { nameAr, nameEn, icon, baseRate, basePoints, minPoints, maxPoints } = category;
  return { nameAr, nameEn, icon: icon ?? '', baseRate, basePoints, minPoints, maxPoints };
}

export function toCreateBody(values: CategoryFormValues): CategoryCreate {
  return { ...values, icon: values.icon || null };
}

/** `PATCH` sends only the fields the admin changed (contract: "Send only the fields to change"). */
export function toUpdateBody(
  values: CategoryFormValues,
  changed: ReadonlySet<CategoryFormField>,
): CategoryUpdate {
  const body = toCreateBody(values);
  return Object.fromEntries(
    CATEGORY_FORM_FIELDS.filter((f) => changed.has(f)).map((f) => [f, body[f]]),
  );
}
