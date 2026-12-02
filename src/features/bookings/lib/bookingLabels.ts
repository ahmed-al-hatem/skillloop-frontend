import type { StatusBadgeVariant } from '@/shared/components/ui/StatusBadge';
import { formatDateTime, formatNumber } from '@/shared/lib/format';
import type { BookingListItem, BookingServiceType, BookingStatus } from '../schemas/booking.schema';

/** Arabic label + badge colour per status. DECLINED is «مرفوض» (plan §2 #8). */
export const BOOKING_STATUS: Record<BookingStatus, { label: string; variant: StatusBadgeVariant }> =
  {
    PENDING: { label: 'بانتظار الرد', variant: 'info' },
    ACCEPTED: { label: 'مقبول', variant: 'info' },
    DELIVERED: { label: 'تم التسليم', variant: 'warning' },
    COMPLETED: { label: 'مكتمل', variant: 'success' },
    DISPUTED: { label: 'قيد النزاع', variant: 'danger' },
    RESOLVED: { label: 'تم حل النزاع', variant: 'success' },
    DECLINED: { label: 'مرفوض', variant: 'neutral' },
    CANCELLED: { label: 'ملغى', variant: 'neutral' },
  };

/** Filter chips, in the design's order. */
export const STATUS_FILTERS: BookingStatus[] = [
  'PENDING',
  'ACCEPTED',
  'DELIVERED',
  'COMPLETED',
  'DISPUTED',
  'RESOLVED',
  'DECLINED',
  'CANCELLED',
];

/** «منتج» for DELIVERABLE, the same word as the service wizard and cards (plan §2.1 #7). */
export const SERVICE_TYPE_LABEL: Record<BookingServiceType, string> = {
  SESSION: 'جلسة',
  DELIVERABLE: 'منتج',
};

/** The date that matters most for a booking right now, with its label. */
export function bookingWhen(
  b: Pick<
    BookingListItem,
    'status' | 'scheduledAt' | 'dueAt' | 'updatedAt' | 'createdAt' | 'serviceType'
  >,
) {
  if (b.scheduledAt) return { label: 'الموعد المتفق عليه', value: formatDateTime(b.scheduledAt) };
  if (b.dueAt) return { label: 'موعد التسليم', value: formatDateTime(b.dueAt) };
  if (b.status === 'ACCEPTED' && b.serviceType === 'SESSION')
    return { label: 'الموعد', value: 'لم يُحدَّد بعد' };
  if (b.status === 'PENDING') return { label: 'تاريخ الطلب', value: formatDateTime(b.createdAt) };
  return { label: 'آخر تحديث', value: formatDateTime(b.updatedAt) };
}

/** Whole hours left until `iso` (at least 1), for "يُلغى تلقائياً خلال X ساعة" (see `hoursText`). */
export function hoursLeft(iso: string, now = Date.now()) {
  return Math.max(1, Math.ceil((Date.parse(iso) - now) / 3_600_000));
}

const arabicPlural = new Intl.PluralRules('ar');

/**
 * A number of hours with the right Arabic form: «ساعة واحدة»، «ساعتان» («ساعتين» after a
 * preposition such as «خلال»)، «5 ساعات»، «12 ساعة».
 */
export function hoursText(n: number, { afterPreposition = false } = {}) {
  switch (arabicPlural.select(n)) {
    case 'one':
      return 'ساعة واحدة';
    case 'two':
      return afterPreposition ? 'ساعتين' : 'ساعتان';
    case 'few':
      return `${formatNumber(n)} ساعات`;
    default:
      return `${formatNumber(n)} ساعة`;
  }
}
