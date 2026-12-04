import type { BookingStatus } from '../schemas/booking.schema';

/**
 * Two-tone 24×24 icon: `path` is the stroke, `accent` a filled shape under it. `lime` accents use
 * the brand lime; the others a soft tint of the text colour (rejected, cancelled, dispute).
 */
export type DuoIconShape = { path: string; accent: string; lime: boolean };

const CIRCLE = 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z';
const STAR = 'M12 3l2.6 5.5 6 .8-4.4 4.1 1.1 6L12 16.5l-5.3 2.9 1.1-6L3.4 9.3l6-.8z';
const BUBBLE = 'M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-5 4v-4H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z';

/** «الكل»: four rounded squares, one filled. */
export const ALL_ICON: DuoIconShape = {
  path: 'M5 4h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM15 4h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM5 14h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1zM15 14h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1z',
  accent: 'M14 4h6v6h-6z',
  lime: true,
};

/** One icon per booking status (design: «أيقونات الحالات»). */
export const STATUS_ICONS: Record<BookingStatus, DuoIconShape> = {
  // Hourglass: time is running.
  PENDING: {
    path: 'M6 3h12M6 21h12M8 3c0 4.5 4 5.5 4 9s-4 4.5-4 9M16 3c0 4.5-4 5.5-4 9s4 4.5 4 9',
    accent: 'M8.5 20.5h7L12 15.5z',
    lime: true,
  },
  // A check inside a coin.
  ACCEPTED: { path: `${CIRCLE}M8 12.5l2.7 2.7L16.5 9.5`, accent: CIRCLE, lime: true },
  // A parcel that arrived.
  DELIVERED: {
    path: 'M3 7.5L12 3l9 4.5v9L12 21l-9-4.5zM3 7.5l9 4.5 9-4.5M12 12v9',
    accent: 'M3 7.5L12 3l9 4.5L12 12z',
    lime: true,
  },
  // Achievement star.
  COMPLETED: { path: STAR, accent: STAR, lime: true },
  // Scales of justice.
  DISPUTED: {
    path: 'M12 4v16M8 20h8M5 7h14M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0z',
    accent: 'M2 13a3 3 0 0 0 6 0zM16 13a3 3 0 0 0 6 0z',
    lime: false,
  },
  // A talk that ended in agreement.
  RESOLVED: { path: `${BUBBLE}M8.5 10.5l2.3 2.3 4.7-4.6`, accent: BUBBLE, lime: true },
  DECLINED: { path: `${CIRCLE}M9 9l6 6M15 9l-6 6`, accent: CIRCLE, lime: false },
  CANCELLED: { path: `${CIRCLE}M5.6 5.6l12.8 12.8`, accent: CIRCLE, lime: false },
};
