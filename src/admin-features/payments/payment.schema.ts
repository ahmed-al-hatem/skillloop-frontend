import { z } from 'zod';
import { AdminPersonSchema } from '@/admin-features/bookings';
import { PaymentSchema } from '@/features/wallet';
import { listParamsShape } from '@/shared/hooks/useListParams';

export const AdminPaymentStatusSchema = z.enum(['PENDING', 'PAID', 'FAILED', 'EXPIRED']);
export const AdminPaymentSchema = PaymentSchema.extend({
  id: z.uuid(),
  status: AdminPaymentStatusSchema,
  user: AdminPersonSchema,
  gateway: z.string(),
  gatewayReference: z.string().nullable(),
  termsAcceptedAt: z.iso.datetime(),
  gatewayPayload: z.record(z.string(), z.unknown()).nullable(),
});
export type AdminPayment = z.infer<typeof AdminPaymentSchema>;

export const PaymentParamsSchema = z.object({
  ...listParamsShape,
  status: AdminPaymentStatusSchema.optional(),
  userId: z.uuid().optional(),
  from: z.iso.date().optional(),
  to: z.iso.date().optional(),
});
export type PaymentParams = z.infer<typeof PaymentParamsSchema>;

export const paymentLabels = {
  PENDING: 'بانتظار الدفع',
  PAID: 'مدفوعة',
  FAILED: 'فشلت',
  EXPIRED: 'منتهية',
} as const;
