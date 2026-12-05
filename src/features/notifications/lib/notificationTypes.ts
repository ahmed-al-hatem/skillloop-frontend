import { LABEL_ICONS, type LabelIcon } from '@/shared/lib/labelIcons';
import { NotificationTypeSchema, type NotificationType } from '../schemas/notification.schema';

/** Two-tone 24×24 icon, the site's label set: `path` stroked, `accent` filled under it. */
export type NotificationIconShape = LabelIcon;

const icon = (path: string, accent: string, lime: boolean): NotificationIconShape => ({
  path,
  accent,
  lime,
});

const CALENDAR_BOX = 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z';
const BADGE =
  'M12 2.5l2.4 1.8 3 .1.9 2.8 2.3 1.9-1 2.9 1 2.9-2.3 1.9-.9 2.8-3 .1L12 21.5l-2.4-1.8-3-.1-.9-2.8-2.3-1.9 1-2.9-1-2.9 2.3-1.9.9-2.8 3-.1z';
const COIN = 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z';
const BELL = 'M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 21h4';

/** Icons the label set doesn't have. */
const EXTRA = {
  calendar: icon(
    `${CALENDAR_BOX}M16 3v4M8 3v4M3 10h18`,
    'M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3H3z',
    true,
  ),
  reminder: icon(
    `${CALENDAR_BOX}M16 3v4M8 3v4M12 11v4l2.5 1.5`,
    'M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3H3z',
    true,
  ),
  changes: icon(
    'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
    'M16.5 3.5a2.1 2.1 0 0 1 3 3L17 9l-3-3z',
    true,
  ),
  coin: icon(
    `${COIN}M14.5 9.5c-.4-1-1.4-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.6 2.5 2 2.5.8 2.5 2-1 2-2.5 2c-1.1 0-2.1-.5-2.5-1.5M12 6.5v1.5M12 16v1.5`,
    COIN,
    true,
  ),
  gift: icon(
    'M4 8h16v4H4zM5 12v9h14v-9M12 8v13M12 8C10 4 7 4 7 6s3 2 5 2c2 0 5 0 5-2s-3-2-5 2',
    'M4 8h16v4H4z',
    true,
  ),
  badge: icon(`${BADGE}M8.7 12.2l2.2 2.2 4.4-4.6`, BADGE, true),
  badgeRejected: icon(`${BADGE}M9.5 9.5l5 5M14.5 9.5l-5 5`, BADGE, false),
  badgeRemoved: icon(`${BADGE}M8.5 12h7`, BADGE, false),
  tag: icon(
    'M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8zM7.5 6a1.5 1.5 0 1 0 0 3a1.5 1.5 0 1 0 0-3z',
    'M3 3h10l3 3-10 10-3-3z',
    true,
  ),
  bell: icon(BELL, 'M6 16h12l1.5 2h-15z', true),
} satisfies Record<string, NotificationIconShape>;

/** Icon tile colours (tokens, so light and dark both work). */
export const NOTIFICATION_TONES = {
  /** Bookings and their next step. */
  brand: 'bg-accent text-primary',
  /** Reminders and the verification badge. */
  info: 'bg-info-muted text-info',
  /** Something waits on the member (delivered work, changes, a dispute). */
  warning: 'bg-warning-muted text-warning',
  /** Good news that closed something (resolved, accepted suggestion). */
  success: 'bg-success-muted text-success',
  /** Points came in: the brand lime, like the coin. */
  points: 'bg-brand-lime/25 text-foreground',
  /** Declined, cancelled, failed. */
  danger: 'bg-danger-muted text-danger',
  /** Ended without action (expired, badge removed) and unknown types. */
  neutral: 'bg-muted text-muted-foreground',
} as const;
export type NotificationTone = keyof typeof NOTIFICATION_TONES;

type Look = { icon: NotificationIconShape; tone: NotificationTone };

/** Icon and colour of every type. The text itself always comes from the API. */
export const NOTIFICATION_LOOK: Record<NotificationType, Look> = {
  BOOKING_REQUESTED: { icon: EXTRA.calendar, tone: 'brand' },
  BOOKING_ACCEPTED: { icon: LABEL_ICONS.accepted, tone: 'brand' },
  BOOKING_DECLINED: { icon: LABEL_ICONS.declined, tone: 'danger' },
  BOOKING_CANCELLED: { icon: LABEL_ICONS.cancelled, tone: 'danger' },
  BOOKING_DELIVERED: { icon: LABEL_ICONS.delivered, tone: 'warning' },
  BOOKING_CHANGES_REQUESTED: { icon: EXTRA.changes, tone: 'warning' },
  BOOKING_COMPLETED: { icon: LABEL_ICONS.completed, tone: 'brand' },
  BOOKING_EXPIRED: { icon: LABEL_ICONS.expired, tone: 'neutral' },
  SESSION_REMINDER: { icon: EXTRA.reminder, tone: 'info' },
  DISPUTE_OPENED: { icon: LABEL_ICONS.dispute, tone: 'warning' },
  DISPUTE_QUEUED: { icon: LABEL_ICONS.dispute, tone: 'warning' },
  DISPUTE_RESOLVED: { icon: LABEL_ICONS.resolved, tone: 'success' },
  POINTS_PURCHASED: { icon: EXTRA.coin, tone: 'points' },
  PAYMENT_FAILED: { icon: LABEL_ICONS.failed, tone: 'danger' },
  FIRST_SERVICE_POINTS: { icon: EXTRA.gift, tone: 'points' },
  BADGE_APPROVED: { icon: EXTRA.badge, tone: 'info' },
  BADGE_REJECTED: { icon: EXTRA.badgeRejected, tone: 'danger' },
  BADGE_REMOVED: { icon: EXTRA.badgeRemoved, tone: 'neutral' },
  SUGGESTION_ACCEPTED: { icon: EXTRA.tag, tone: 'success' },
};

/** Plain bell: types this build doesn't know yet, and the empty list. */
export const NOTIFICATION_BELL_ICON = EXTRA.bell;

const FALLBACK: Look = { icon: EXTRA.bell, tone: 'neutral' };

/** Look of a type as the API sent it; a type this build doesn't know yet gets a plain bell. */
export function notificationLook(type: string): Look {
  const known = NotificationTypeSchema.safeParse(type);
  return known.success ? NOTIFICATION_LOOK[known.data] : FALLBACK;
}
