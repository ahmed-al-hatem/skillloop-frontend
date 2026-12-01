import { z } from 'zod';
import { CategorySchema } from '@/features/categories';
import { ServiceCardSchema } from '@/features/services';

/* Schemas copied from openapi.yaml (components/schemas). */

/** Links on a profile (`limits.max_links`, PROF-05). */
export const MAX_LINKS = 10;
export const LINK_NAME_MIN = 2;
export const LINK_NAME_MAX = 40;

/** `Link`: a named link on the profile (portfolio, LinkedIn…). */
export const LinkSchema = z.object({ id: z.string(), name: z.string(), url: z.string() });
export type Link = z.infer<typeof LinkSchema>;

const linkName = z
  .string()
  .trim()
  .min(LINK_NAME_MIN, `الاسم ${LINK_NAME_MIN} حرفان على الأقل`)
  .max(LINK_NAME_MAX, `الاسم ${LINK_NAME_MAX} حرفاً كحد أقصى`);
const httpsUrl = z
  .string()
  .trim()
  .regex(/^https:\/\//, 'الرابط يبدأ بـ https://')
  .pipe(z.url('الرابط غير صحيح'));

/** `LinkInput` body of `POST /me/links`. */
export const LinkInputSchema = z.object({ name: linkName, url: httpsUrl });
export type LinkInput = z.infer<typeof LinkInputSchema>;

/** `LinkUpdate` body of `PATCH /me/links/{id}`: only the fields to change. */
export const LinkUpdateSchema = LinkInputSchema.partial();
export type LinkUpdate = z.infer<typeof LinkUpdateSchema>;

export const SkillKindSchema = z.enum(['OFFER', 'LEARN']);
export type SkillKind = z.infer<typeof SkillKindSchema>;

/** `Skill`: OFFER = I can do it, LEARN = I want to learn it. `customName` only for 'Other'. */
export const SkillSchema = z.object({
  id: z.string(),
  kind: SkillKindSchema,
  category: CategorySchema,
  customName: z.string().nullable(),
});
export type Skill = z.infer<typeof SkillSchema>;

/** `PublicProfile` (`GET /users/{id}`): what anyone can see. Never the email or the phone. */
export const PublicProfileSchema = z.object({
  id: z.string(),
  fullName: z.string(),
  photoUrl: z.string().nullable(),
  bio: z.string().nullable(),
  city: z.string().nullable(),
  ratingAvg: z.number(),
  ratingCount: z.number().int(),
  completedBookingsCount: z.number().int(),
  memberSince: z.iso.datetime(),
  hasVerifiedBadge: z.boolean(),
  skills: z.array(SkillSchema),
  links: z.array(LinkSchema),
  /** Active services only. */
  services: z.array(ServiceCardSchema),
});
export type PublicProfile = z.infer<typeof PublicProfileSchema>;
