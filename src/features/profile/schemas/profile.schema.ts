import { z } from 'zod';
import { CategorySchema } from '@/features/categories';
import { ServiceCardSchema } from '@/features/services';

/* Schemas copied from openapi.yaml (components/schemas). */

/** Proof links per badge request (VER-01). */
export const MAX_PROOF_LINKS = 5;
export const LINK_NAME_MIN = 2;
export const LINK_NAME_MAX = 40;
export const VERIFICATION_NOTE_MAX = 500;

/** `Link`: a named link on the profile (portfolio, LinkedIn…). */
export const LinkSchema = z.object({ id: z.string(), name: z.string(), url: z.string() });
export type Link = z.infer<typeof LinkSchema>;

const linkName = z
  .string()
  .trim()
  .min(1, 'اكتب اسماً')
  .min(LINK_NAME_MIN, 'الاسم حرفان على الأقل')
  .max(LINK_NAME_MAX, `الاسم ${LINK_NAME_MAX} حرفاً كحد أقصى`);
const httpsUrl = z
  .string()
  .trim()
  .min(1, 'الصق الرابط')
  .max(500, 'الرابط 500 حرف كحد أقصى')
  .regex(/^https:\/\//i, 'الرابط يبدأ بـ https://')
  .pipe(z.url('الرابط غير صحيح'));

/** `LinkInput` body of `POST /me/links`. Also the shape of a badge proof link (`VerificationLink`). */
export const LinkInputSchema = z.object({ name: linkName, url: httpsUrl });
export type LinkInput = z.infer<typeof LinkInputSchema>;

/** `LinkUpdate` body of `PATCH /me/links/{id}`: only the fields to change. */
export const LinkUpdateSchema = LinkInputSchema.partial();
export type LinkUpdate = z.infer<typeof LinkUpdateSchema>;

/** `ProfileCategory`: a category on a member's profile. `customName` only for "Other". */
export const ProfileCategorySchema = z.object({
  id: z.uuid(),
  category: CategorySchema,
  customName: z.string().nullable(),
});
export type ProfileCategory = z.infer<typeof ProfileCategorySchema>;

/** `POST /me/categories`. "Other" requires a custom name, which creates a suggestion. */
export const AddProfileCategoryRequestSchema = z.strictObject({
  categoryId: z.uuid('اختر تصنيفاً.'),
  customName: z
    .string()
    .trim()
    .min(2, 'الاسم حرفان على الأقل')
    .max(50, 'الاسم 50 حرفاً كحد أقصى')
    .optional(),
});
export type AddProfileCategoryRequest = z.infer<typeof AddProfileCategoryRequestSchema>;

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
  categories: z.array(ProfileCategorySchema),
  links: z.array(LinkSchema),
  /** Active services only. */
  services: z.array(ServiceCardSchema),
});
export type PublicProfile = z.infer<typeof PublicProfileSchema>;

/** `VerificationStatus`. REVOKED = the badge from this request was removed later (5.8). */
export const VerificationStatusSchema = z.enum(['PENDING', 'APPROVED', 'REJECTED', 'REVOKED']);
export type VerificationStatus = z.infer<typeof VerificationStatusSchema>;

/** `VerificationRequest`: one verified-badge request and its review. */
export const VerificationRequestSchema = z.object({
  id: z.string(),
  status: VerificationStatusSchema,
  links: z.array(z.object({ name: z.string(), url: z.string() })),
  note: z.string().nullable(),
  /** Set when rejected. */
  reviewReason: z.string().nullable(),
  reviewedAt: z.iso.datetime().nullable(),
  /** Set when the badge was removed. */
  revokedReason: z.string().nullable(),
  revokedAt: z.iso.datetime().nullable(),
  createdAt: z.iso.datetime(),
});
export type VerificationRequest = z.infer<typeof VerificationRequestSchema>;

/** `MyVerification` (`GET /me/verification`, VER-08). */
export const MyVerificationSchema = z.object({
  hasVerifiedBadge: z.boolean(),
  latestRequest: VerificationRequestSchema.nullable(),
  /** When a new request is allowed. Null = now (or a request is pending, or the badge is active). */
  canRequestAt: z.iso.datetime().nullable(),
});
export type MyVerification = z.infer<typeof MyVerificationSchema>;

/** `CreateVerificationRequest` body of `POST /me/verification`: 1–5 proof links + optional note. */
export const CreateVerificationRequestSchema = z.object({
  links: z
    .array(LinkInputSchema)
    .min(1, 'أضف رابط إثبات واحداً على الأقل')
    .max(MAX_PROOF_LINKS, `${MAX_PROOF_LINKS} روابط كحد أقصى`),
  note: z
    .string()
    .trim()
    .max(VERIFICATION_NOTE_MAX, `الملاحظة ${VERIFICATION_NOTE_MAX} حرف كحد أقصى`)
    .optional(),
});
export type CreateVerificationRequest = z.infer<typeof CreateVerificationRequestSchema>;
