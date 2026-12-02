import { z } from 'zod';

/** `PaymentStatus` from openapi.yaml. PENDING until the gateway confirms. */
export const PaymentStatusSchema = z.enum(['PENDING', 'PAID', 'FAILED', 'EXPIRED']);
export type PaymentStatus = z.infer<typeof PaymentStatusSchema>;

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
  checkoutUrl: z.string(),
});
export type CreatePaymentResponse = z.infer<typeof CreatePaymentResponseSchema>;
