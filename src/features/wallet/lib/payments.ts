import type { StatusBadgeVariant } from '@/shared/components/ui/StatusBadge';
import type { Payment, PaymentStatus } from '../schemas/payment.schema';

/** Arabic label + badge colour per payment status. PENDING is «قيد المعالجة» (plan §2.1 #9). */
export const PAYMENT_STATUS: Record<PaymentStatus, { label: string; variant: StatusBadgeVariant }> =
  {
    PENDING: { label: 'قيد المعالجة', variant: 'info' },
    PAID: { label: 'مدفوعة', variant: 'success' },
    FAILED: { label: 'فشلت', variant: 'danger' },
    EXPIRED: { label: 'انتهت صلاحيتها', variant: 'neutral' },
  };

/** Filter chips, in the design's order. */
export const PAYMENT_FILTERS: { value: PaymentStatus; label: string }[] = (
  ['PENDING', 'PAID', 'FAILED', 'EXPIRED'] as const
).map((value) => ({ value, label: PAYMENT_STATUS[value].label }));

/** A failed or expired payment can be started again (a new `POST /payments`). */
export const canRetryPayment = (p: Pick<Payment, 'status'>) =>
  p.status === 'FAILED' || p.status === 'EXPIRED';

/**
 * Display-only price: the API's smallest-unit amount in the currency's own decimals,
 * "2000, USD" → "20.00". Nothing is computed; the backend sends the price.
 */
export function formatPrice(priceCents: number, currency: string) {
  const digits =
    new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions()
      .maximumFractionDigits ?? 2;
  return new Intl.NumberFormat('en', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(priceCents / 10 ** digits);
}

/** Short reference for a payment, shown like an order number: the first 8 hex digits of its id. */
export const paymentRef = (id: string) => `#${id.replace(/-/g, '').slice(0, 8).toUpperCase()}`;
