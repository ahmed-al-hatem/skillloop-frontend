import { z } from 'zod';

/* From openapi.yaml: `CreateReviewRequest`, `DisputeReason`, `CreateDisputeForm`, `Dispute`. */

/** 1–5 stars, optional comment up to 500 (the contract's limit wins over the design's 1000). */
export const ReviewFormSchema = z.object({
  rating: z.number().int().min(1, 'اختر عدد النجوم').max(5),
  comment: z.string().trim().max(500, 'الحد 500 حرف'),
});
export type ReviewForm = z.infer<typeof ReviewFormSchema>;

export const DisputeReasonSchema = z.enum([
  'PROVIDER_NO_SHOW',
  'NOT_DELIVERED',
  'POOR_QUALITY',
  'NOT_AS_DESCRIBED',
  'OTHER',
]);
export type DisputeReason = z.infer<typeof DisputeReasonSchema>;

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

/** Up to 5 JPG/PNG/WEBP screenshots, 5 MB each (both sides of a dispute). */
const DisputeImagesSchema = z
  .array(z.instanceof(File))
  .max(5, 'الحد 5 صور')
  .refine(
    (files) => files.every((f) => IMAGE_TYPES.includes(f.type)),
    'الصور بصيغة JPG أو PNG أو WEBP فقط',
  )
  .refine((files) => files.every((f) => f.size <= MAX_IMAGE_BYTES), 'حجم الصورة حتى 5 ميغابايت');

/** Receiver opens a dispute: reason + description (20–2000) + up to 5 screenshots. */
export const DisputeFormSchema = z.object({
  reason: DisputeReasonSchema,
  description: z.string().trim().min(20, 'اكتب 20 حرفاً على الأقل').max(2000, 'الحد 2000 حرف'),
  images: DisputeImagesSchema,
});
export type DisputeForm = z.infer<typeof DisputeFormSchema>;

/** Provider's one reply (`POST /disputes/{id}/response`): text 1–2000 + up to 5 screenshots. */
export const DisputeResponseFormSchema = z.object({
  response: z.string().trim().min(1, 'اكتب ردك').max(2000, 'الحد 2000 حرف'),
  images: DisputeImagesSchema,
});
export type DisputeResponseForm = z.infer<typeof DisputeResponseFormSchema>;

export const DisputeDecisionSchema = z.enum(['REFUND_RECEIVER', 'PAY_PROVIDER', 'SPLIT']);
export type DisputeDecision = z.infer<typeof DisputeDecisionSchema>;

/**
 * `Dispute`, the same for both sides: `GET /disputes/{id}`, `POST /bookings/{id}/dispute` (201)
 * and `POST /disputes/{id}/response` (200). Image URLs are signed and expire after 15 minutes.
 */
export const DisputeSchema = z.object({
  id: z.string(),
  bookingId: z.string(),
  status: z.enum(['OPEN', 'RESOLVED']),
  reason: DisputeReasonSchema,
  description: z.string(),
  receiverImages: z.array(z.url()).max(5),
  providerResponse: z.string().nullable(),
  providerImages: z.array(z.url()).max(5),
  providerRespondedAt: z.iso.datetime().nullable(),
  decision: DisputeDecisionSchema.nullable(),
  receiverPercent: z.number().int().min(0).max(100).nullable(),
  adminNote: z.string().nullable(),
  resolvedAt: z.iso.datetime().nullable(),
  createdAt: z.iso.datetime(),
});
export type Dispute = z.infer<typeof DisputeSchema>;
