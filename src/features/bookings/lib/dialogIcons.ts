import { STATUS_ICONS, type DuoIconShape } from './statusIcons';
import type { DisputeReason } from '../schemas/review-dispute.schema';

const CALENDAR =
  'M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM4 10h16M8 3v4M16 3v4';
const CALENDAR_TOP = 'M4 5h16v5H4z';
const STAR = 'M12 3l2.4 5 5.6.8-4 3.9.9 5.5L12 15.6 7.1 18.2l.9-5.5-4-3.9 5.6-.8z';
const PLANE_WING = 'M21 3l-6.5 18-3.5-7z';

/** Icon tile of each booking dialog (design: «نوافذ التأكيد» and «نوافذ النماذج»). */
export const DIALOG_ICONS = {
  accept: STATUS_ICONS.ACCEPTED,
  decline: STATUS_ICONS.DECLINED,
  cancel: { path: `${CALENDAR}M10 13.5l4 4M14 13.5l-4 4`, accent: CALENDAR_TOP, lime: false },
  deliverProduct: STATUS_ICONS.DELIVERED,
  deliverSession: { path: `${CALENDAR}M9 15l2 2 4-4`, accent: CALENDAR_TOP, lime: true },
  // Points land in the tray.
  confirm: {
    path: 'M12 3v11M7.5 9.5L12 14l4.5-4.5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3',
    accent: 'M4 16h16v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z',
    lime: true,
  },
  send: { path: 'M21 3L10 14M21 3l-6.5 18-3.5-7-7-3.5z', accent: PLANE_WING, lime: true },
  changes: {
    path: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
    accent: 'M16.5 3.5a2.1 2.1 0 0 1 3 3L17 9l-3-3z',
    lime: true,
  },
  schedule: { path: `${CALENDAR}M12 13v3l2 1`, accent: CALENDAR_TOP, lime: true },
  review: { path: STAR, accent: STAR, lime: true },
  dispute: {
    path: 'M12 3v18M8 21h8M5 7h14M7.2 4L4 9.5a3.2 3.2 0 0 0 6.5 0L7.2 4zM16.8 4l-3.3 5.5a3.2 3.2 0 0 0 6.5 0L16.8 4z',
    accent: 'M4 9.5h6.5L7.2 4zM13.5 9.5H20L16.8 4z',
    lime: true,
  },
  reply: {
    path: 'M4 5h16v11H9l-5 4zM8 9.5h8M8 12.5h5',
    accent: 'M4 5h16v11H9l-5 4z',
    lime: true,
  },
} satisfies Record<string, DuoIconShape>;

export type DialogIconName = keyof typeof DIALOG_ICONS;

/** Line icons of the fact rows under a dialog's summary (no accent shape). */
export const FACT_ICONS = {
  /** Points go back to a balance. */
  points: { path: 'M3 12a9 9 0 1 0 2.6-6.4L3 8M3 3v5h5', accent: '', lime: false },
  time: { path: 'M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z', accent: '', lime: false },
  lock: { path: 'M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3', accent: '', lime: false },
  star: { path: STAR, accent: '', lime: false },
  pause: { path: 'M10 9v6M14 9v6M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z', accent: '', lime: false },
} satisfies Record<string, DuoIconShape>;

export type FactIconName = keyof typeof FACT_ICONS;

/** Icon of each dispute reason on the reason chips of «افتح نزاعاً». */
export const REASON_ICONS: Record<DisputeReason, DuoIconShape> = {
  PROVIDER_NO_SHOW: {
    path: 'M12 12a4 4 0 1 0 0-8a4 4 0 1 0 0 8zM5 20a7 7 0 0 1 10-6.3M16 16l5 5M21 16l-5 5',
    accent: '',
    lime: false,
  },
  NOT_DELIVERED: { path: STATUS_ICONS.DELIVERED.path, accent: '', lime: false },
  POOR_QUALITY: { path: STAR, accent: '', lime: false },
  NOT_AS_DESCRIBED: {
    path: 'M5 4h10l4 4v12H5zM14 4v5h5M9 13l6 4M15 13l-6 4',
    accent: '',
    lime: false,
  },
  OTHER: { path: 'M6 12h.01M12 12h.01M18 12h.01', accent: '', lime: false },
};
