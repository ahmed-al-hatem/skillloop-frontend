import { formatRelative } from '@/shared/lib/format';

/** Arabic with Latin digits, like the rest of the site. */
const LOCALE = 'ar-u-nu-latn';

export type NotificationDay = 'today' | 'yesterday' | 'older';

/** Group headings, in display order. */
export const NOTIFICATION_DAYS: { day: NotificationDay; label: string }[] = [
  { day: 'today', label: 'اليوم' },
  { day: 'yesterday', label: 'أمس' },
  { day: 'older', label: 'أقدم' },
];

/** Midnight of the viewer's local day (the API sends UTC; groups follow the member's clock). */
function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

/** Which group a notification falls in, by the viewer's local calendar day. */
export function notificationDay(iso: string, now = new Date()): NotificationDay {
  const today = startOfDay(now);
  const time = new Date(iso).getTime();
  if (time >= today) return 'today';
  // Not `today - 24h`: a day with a DST change is 23 or 25 hours long.
  const yesterday = startOfDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
  return time >= yesterday ? 'yesterday' : 'older';
}

/**
 * Rows split into «اليوم», «أمس» and «أقدم», keeping the API's order (newest first) inside each.
 * Empty groups are left out.
 */
export function groupNotificationsByDay<T extends { createdAt: string }>(
  items: T[],
  now = new Date(),
) {
  return NOTIFICATION_DAYS.map(({ day, label }) => ({
    day,
    label,
    items: items.filter((item) => notificationDay(item.createdAt, now) === day),
  })).filter((group) => group.items.length > 0);
}

/**
 * The short time of a row: «منذ 10 دقائق» today, the clock time yesterday («8:15 م»), then the
 * date («30 نوفمبر», with the year when it isn't this year).
 */
export function notificationTime(iso: string, now = new Date()) {
  const date = new Date(iso);
  const day = notificationDay(iso, now);
  if (day === 'today') return formatRelative(date, now, LOCALE);
  if (day === 'yesterday')
    return new Intl.DateTimeFormat(LOCALE, { timeStyle: 'short' }).format(date);
  const sameYear = date.getFullYear() === now.getFullYear();
  return new Intl.DateTimeFormat(LOCALE, {
    day: 'numeric',
    month: 'long',
    ...(sameYear ? {} : { year: 'numeric' }),
  }).format(date);
}
