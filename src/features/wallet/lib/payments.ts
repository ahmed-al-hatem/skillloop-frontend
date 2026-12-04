import { LABEL_ICONS, type LabelIconName } from '@/shared/lib/labelIcons';
import type { Payment, PaymentMethod, PaymentStatus } from '../schemas/payment.schema';

/** Arabic label + label icon per payment status. PENDING is «قيد المعالجة» (plan §2.1 #9). */
export const PAYMENT_STATUS: Record<PaymentStatus, { label: string; icon: LabelIconName }> = {
  PENDING: { label: 'قيد المعالجة', icon: 'processing' },
  PENDING_VERIFICATION: { label: 'قيد المراجعة', icon: 'review' },
  PAID: { label: 'مدفوعة', icon: 'completed' },
  FAILED: { label: 'فشلت', icon: 'failed' },
  EXPIRED: { label: 'انتهت صلاحيتها', icon: 'expired' },
  REJECTED: { label: 'مرفوضة', icon: 'declined' },
};

/** Filter chips, in the design's order, with the same icons as the status labels. */
const PAYMENT_FILTERS = (
  ['PENDING', 'PENDING_VERIFICATION', 'PAID', 'FAILED', 'EXPIRED', 'REJECTED'] as const
).map((value) => ({
  value,
  label: PAYMENT_STATUS[value].label,
  icon: LABEL_ICONS[PAYMENT_STATUS[value].icon],
}));

export function paymentFilters(includeManualStatuses: boolean) {
  return includeManualStatuses
    ? PAYMENT_FILTERS
    : PAYMENT_FILTERS.filter(
        ({ value }) => value !== 'PENDING_VERIFICATION' && value !== 'REJECTED',
      );
}

/** A failed, expired or rejected payment can be started again (a new checkout of the same package). */
export const canRetryPayment = (p: Pick<Payment, 'status'>) =>
  p.status === 'FAILED' || p.status === 'EXPIRED' || p.status === 'REJECTED';

/** Names shown for each way to pay. */
export const PAYMENT_METHODS: Record<
  PaymentMethod,
  { label: string; description: string; hint: string }
> = {
  STRIPE: {
    label: 'بطاقة بنكية',
    description: 'ادفع بالبطاقة عبر صفحة Stripe الآمنة. تُضاف النقاط فور تأكيد الدفع.',
    hint: 'تأكيد فوري',
  },
  SHAM_CASH: {
    label: 'شام كاش',
    description: 'حوّل المبلغ من تطبيق شام كاش ثم أرسل إثبات التحويل لنراجعه.',
    hint: 'مراجعة يدوية',
  },
};

/**
 * Rules of the receipt upload. PROPOSED: the backend has not fixed them yet, so keep them here in
 * one place and replace them with the real limits when it does.
 */
export const PROOF_RULES = {
  maxBytes: 5 * 1024 * 1024,
  maxMb: 5,
  types: ['image/jpeg', 'image/png', 'image/webp'],
  accept: 'image/jpeg,image/png,image/webp',
  typesLabel: 'JPG أو PNG أو WebP',
} as const;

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

/** "12.4 KB", "2.1 MB": a file size for the receipt preview. */
export function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
