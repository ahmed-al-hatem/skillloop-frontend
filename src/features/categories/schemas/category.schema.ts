import { z } from 'zod';

/** `Category` from openapi.yaml (components/schemas). */
export const CategorySchema = z.object({
  id: z.string(),
  nameAr: z.string(),
  nameEn: z.string(),
  slug: z.string(),
  /** Icon key chosen by the admin, e.g. "languages". */
  icon: z.string().nullable(),
  /** True only for the special 'Other' category. */
  isOther: z.boolean(),
  sortOrder: z.number().int(),
});
export type Category = z.infer<typeof CategorySchema>;
