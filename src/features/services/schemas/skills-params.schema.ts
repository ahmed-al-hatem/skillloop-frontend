import { z } from 'zod';
import { ServiceSortSchema, ServiceTypeSchema } from './service.schema';

/**
 * State of the skills page, kept in the URL (shareable, survives refresh, Back works).
 * - `q`, `categoryId`, `type`, `sort` map 1:1 to `GET /services` params.
 * - `category`: a footer slug (`?category=design`), turned into `categoryId` on the page.
 * - `service`: id of the service open in the details dialog.
 * - `book`: `1` while that dialog shows the booking step (Back returns to the details, and a
 *   login link brings the member straight back to the booking).
 */
export const SkillsParamsSchema = z.object({
  q: z.string().trim().max(100).default(''),
  categoryId: z.string().min(1).optional(),
  /** Same key as `SKILL_CATEGORY_PARAM` in the categories feature. */
  category: z.string().min(1).optional(),
  type: ServiceTypeSchema.optional(),
  sort: ServiceSortSchema.default('rating'),
  service: z.string().min(1).optional(),
  book: z.literal('1').optional(),
});
export type SkillsParams = z.infer<typeof SkillsParamsSchema>;

/** Services per "عرض المزيد" page: divides evenly into 4, 3, 2 and 1 grid columns. */
export const SKILLS_PAGE_SIZE = 24;
