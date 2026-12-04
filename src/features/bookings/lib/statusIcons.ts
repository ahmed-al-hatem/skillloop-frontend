import { LABEL_ICONS, type LabelIcon } from '@/shared/lib/labelIcons';
import type { BookingStatus } from '../schemas/booking.schema';

/**
 * Two-tone 24×24 icon: `path` is the stroke, `accent` a filled shape under it. `lime` accents use
 * the brand lime; the others a soft tint of the text colour (rejected, cancelled, dispute).
 */
export type DuoIconShape = LabelIcon;

/** «الكل»: four rounded squares, one filled. */
export const ALL_ICON: DuoIconShape = {
  path: 'M5 4h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM15 4h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM5 14h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1zM15 14h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1z',
  accent: 'M14 4h6v6h-6z',
  lime: true,
};

/** One icon per booking status (design: «أيقونات الحالات»), the same set as the site's labels. */
export const STATUS_ICONS: Record<BookingStatus, DuoIconShape> = {
  PENDING: LABEL_ICONS.pending,
  ACCEPTED: LABEL_ICONS.accepted,
  DELIVERED: LABEL_ICONS.delivered,
  COMPLETED: LABEL_ICONS.completed,
  DISPUTED: LABEL_ICONS.dispute,
  RESOLVED: LABEL_ICONS.resolved,
  DECLINED: LABEL_ICONS.declined,
  CANCELLED: LABEL_ICONS.cancelled,
};
