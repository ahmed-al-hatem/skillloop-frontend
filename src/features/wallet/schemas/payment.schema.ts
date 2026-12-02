import { z } from 'zod';

/**
 * `PaymentStatus` from openapi.yaml (PENDING, PAID, FAILED, EXPIRED) + two statuses of the manual
 * Sham Cash flow that are PROPOSED, not in the contract yet: PENDING_VERIFICATION (proof sent, an
 * admin is checking) and REJECTED (the admin refused it).
 */
export const PaymentStatusSchema = z.enum([
  'PENDING',
  'PENDING_VERIFICATION',
  'PAID',
  'FAILED',
  'EXPIRED',
  'REJECTED',
]);
export type PaymentStatus = z.infer<typeof PaymentStatusSchema>;

/** How the member pays. STRIPE = hosted card checkout. SHAM_CASH = manual transfer + proof (PROPOSED). */
export const PaymentMethodSchema = z.enum(['STRIPE', 'SHAM_CASH']);
export type PaymentMethod = z.infer<typeof PaymentMethodSchema>;

/** `PointPackage` from openapi.yaml. Every number comes from the backend (plan §2.1 #10). */
export const PointPackageSchema = z.object({
  id: z.string(),
  /** Stable name, e.g. `STARTER`. */
  code: z.string(),
  nameAr: z.string(),
  nameEn: z.string(),
  points: z.number().int().min(1),
  /** Smallest currency unit: 2000 = 20.00. */
  priceCents: z.number().int().min(1),
  /** ISO 4217. */
  currency: z.string(),
  sortOrder: z.number().int(),
});
export type PointPackage = z.infer<typeof PointPackageSchema>;

/** PROPOSED: where to send the money for a manual Sham Cash payment. */
export const ShamCashInstructionsSchema = z.object({
  accountName: z.string(),
  accountNumber: z.string(),
  /** Smallest currency unit, same as `priceCents`. */
  amount: z.number().int(),
  currency: z.string(),
  /** Reference the member writes in the transfer note, if Sham Cash allows one. */
  reference: z.string(),
});
export type ShamCashInstructions = z.infer<typeof ShamCashInstructionsSchema>;

/** `Payment` from openapi.yaml: a points purchase. `points` / `priceCents` / `currency` are snapshots. */
export const PaymentSchema = z.object({
  id: z.string(),
  status: PaymentStatusSchema,
  package: PointPackageSchema,
  points: z.number().int(),
  priceCents: z.number().int(),
  currency: z.string(),
  /** Relative path on our site to come back to after paying. */
  returnTo: z.string().nullable(),
  failureReason: z.string().nullable(),
  expiresAt: z.string(),
  paidAt: z.string().nullable(),
  failedAt: z.string().nullable(),
  createdAt: z.string(),
  // PROPOSED fields (manual Sham Cash). Optional, so the real contract still parses.
  method: PaymentMethodSchema.nullish(),
  instructions: ShamCashInstructionsSchema.nullish(),
  transactionId: z.string().nullish(),
  submittedAt: z.string().nullish(),
  rejectionReason: z.string().nullish(),
  receiptFileName: z.string().nullish(),
});
export type Payment = z.infer<typeof PaymentSchema>;

/** Query of `GET /payments`. */
export type PaymentsParams = {
  status?: PaymentStatus;
  page?: number;
  pageSize?: number;
};

/** `CreatePaymentRequest`. `acceptTerms` must be true: bought points are not refundable (PAY-04). */
export const CreatePaymentRequestSchema = z.object({
  packageId: z.string(),
  acceptTerms: z.literal(true),
  /** PROPOSED. Leave it out for the current gateway contract; `SHAM_CASH` starts a manual payment. */
  method: PaymentMethodSchema.optional(),
  /** Relative path to come back to after paying (must start with one '/'). Default: the wallet. */
  returnTo: z
    .string()
    .max(300)
    .regex(/^\/[^/]/)
    .optional(),
});
export type CreatePaymentRequest = z.infer<typeof CreatePaymentRequestSchema>;

/** `CreatePaymentResponse`: the PENDING payment and the gateway page to redirect to. */
export const CreatePaymentResponseSchema = z.object({
  payment: PaymentSchema,
  /** Absent for a manual Sham Cash payment (PROPOSED): the payment carries `instructions` instead. */
  checkoutUrl: z.string().nullish(),
});
export type CreatePaymentResponse = z.infer<typeof CreatePaymentResponseSchema>;

/** PROPOSED `POST /payments/{id}/proof` (multipart): the receipt image and the Sham Cash transaction number. Returns the payment, now PENDING_VERIFICATION. */
export type SubmitPaymentProofRequest = { transactionId: string; receipt: File };
