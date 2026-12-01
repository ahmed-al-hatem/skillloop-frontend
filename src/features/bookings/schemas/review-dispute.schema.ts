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

/** Receiver opens a dispute: reason + description (20–2000) + up to 5 screenshots. */
export const DisputeFormSchema = z.object({
  reason: DisputeReasonSchema,
  description: z.string().trim().min(20, 'اكتب 20 حرفاً على الأقل').max(2000, 'الحد 2000 حرف'),
  images: z
    .array(z.instanceof(File))
    .max(5, 'الحد 5 صور')
    .refine(
      (files) => files.every((f) => IMAGE_TYPES.includes(f.type)),
      'الصور بصيغة JPG أو PNG أو WEBP فقط',
    )
    .refine((files) => files.every((f) => f.size <= MAX_IMAGE_BYTES), 'حجم الصورة حتى 5 ميغابايت'),
});
export type DisputeForm = z.infer<typeof DisputeFormSchema>;

/** `Dispute` as returned by `POST /bookings/{id}/dispute` (201). */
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
  decision: z.enum(['REFUND_RECEIVER', 'PAY_PROVIDER', 'SPLIT']).nullable(),
  receiverPercent: z.number().int().min(0).max(100).nullable(),
  adminNote: z.string().nullable(),
  resolvedAt: z.iso.datetime().nullable(),
  createdAt: z.iso.datetime(),
});
export type Dispute = z.infer<typeof DisputeSchema>;
