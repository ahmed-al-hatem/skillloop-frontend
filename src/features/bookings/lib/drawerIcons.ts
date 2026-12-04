import type { DuoIconShape } from './statusIcons';

const line = (path: string): DuoIconShape => ({ path, accent: '', lime: false });

/** Line icons of the booking drawer (design «نوافذ تفاصيل الحجز»): fact tiles and history dots. */
export const DRAWER_ICONS = {
  session: line('M4 6h11v12H4zM15 10l5-3v10l-5-3'),
  product: line('M3 7.5L12 3l9 4.5v9L12 21l-9-4.5zM3 7.5l9 4.5 9-4.5M12 12v9'),
  coin: line(
    'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM9 12c0-1 .8-1.6 1.6-1.6 1.5 0 2 3.2 3.6 3.2.8 0 1.5-.6 1.5-1.6',
  ),
  calendar: line(
    'M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z',
  ),
  clock: line('M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z'),
  sent: line('M22 2 11 13M22 2l-7 20-4-9-9-4z'),
  check: line('m5 12.5 4.5 4.5L19 7.5'),
  box: line('M3 7.5L12 3l9 4.5v9L12 21l-9-4.5zM3 7.5l9 4.5 9-4.5'),
  scale: line('M12 4v16M5 7h14M5 7l-3 6h6zM19 7l-3 6h6z'),
  edit: line('M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z'),
  cross: line('M6 6l12 12M18 6L6 18'),
  star: line('M12 3l2.4 5 5.6.8-4 3.9.9 5.5L12 15.6 7.1 18.2l.9-5.5-4-3.9 5.6-.8z'),
} satisfies Record<string, DuoIconShape>;

export type DrawerIconName = keyof typeof DRAWER_ICONS;

/** History dot icon per `BookingEvent.action`. */
export function eventIcon(action: string): DrawerIconName {
  const map: Record<string, DrawerIconName> = {
    CREATED: 'sent',
    ACCEPTED: 'check',
    SCHEDULE_SET: 'calendar',
    DELIVERED: 'box',
    CHANGES_REQUESTED: 'edit',
    CONFIRMED: 'star',
    AUTO_COMPLETED: 'star',
    DISPUTED: 'scale',
    RESOLVED: 'scale',
    DECLINED: 'cross',
    CANCELLED: 'cross',
    EXPIRED: 'clock',
  };
  return map[action] ?? 'check';
}
