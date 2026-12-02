import { z } from 'zod';

/** `TransactionType` from openapi.yaml (effect of each type: SRS 12.4). */
export const TransactionTypeSchema = z.enum([
  'WELCOME_BONUS',
  'FIRST_SERVICE_BONUS',
  'VERIFIED_BADGE_BONUS',
  'PURCHASE',
  'BOOKING_HOLD',
  'BOOKING_REFUND',
  'BOOKING_PAYMENT',
  'BOOKING_EARNING',
  'DISPUTE_REFUND',
  'DISPUTE_EARNING',
  'ADMIN_ADJUSTMENT',
]);
export type TransactionType = z.infer<typeof TransactionTypeSchema>;

/** `WalletTransaction` from openapi.yaml. Every number is computed by the backend. */
export const WalletTransactionSchema = z.object({
  id: z.string(),
  type: TransactionTypeSchema,
  /** Change to the available balance (+/-). */
  availableChange: z.number().int(),
  /** Change to the held balance (+/-). */
  heldChange: z.number().int(),
  availableAfter: z.number().int(),
  heldAfter: z.number().int(),
  bookingId: z.string().nullable(),
  /** Set for PURCHASE. */
  paymentId: z.string().nullable(),
  note: z.string().nullable(),
  createdAt: z.string(),
});
export type WalletTransaction = z.infer<typeof WalletTransactionSchema>;

/** Query of `GET /wallet/transactions`. */
export type WalletTransactionsParams = {
  type?: TransactionType;
  page?: number;
  pageSize?: number;
};
