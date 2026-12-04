/**
 * Two-tone 24×24 icons of the status labels (design board «الوسوم في الموقع»). `path` is the
 * stroke, `accent` a filled shape under it: lime when `lime`, else a soft tint of the text colour
 * (negative states). The icon tells statuses apart; the colour tells the kind of label.
 */
export type LabelIcon = { path: string; accent: string; lime: boolean };

const C = 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z';
const STAR = 'M12 3l2.6 5.5 6 .8-4.4 4.1 1.1 6L12 16.5l-5.3 2.9 1.1-6L3.4 9.3l6-.8z';
const BUBBLE = 'M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-5 4v-4H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z';
const BOX = 'M3 7.5L12 3l9 4.5v9L12 21l-9-4.5zM3 7.5l9 4.5 9-4.5M12 12v9';
const BOX_TOP = 'M3 7.5L12 3l9 4.5L12 12z';
const EYE = 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6z';
const PUPIL = 'M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6z';
const USER = 'M15 21a6 6 0 0 0-12 0M9 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8z';
const HEAD = 'M9 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8z';
const WARN = 'M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z';

const icon = (path: string, accent: string, lime: boolean): LabelIcon => ({ path, accent, lime });

export const LABEL_ICONS = {
  pending: icon(
    'M6 3h12M6 21h12M8 3c0 4.5 4 5.5 4 9s-4 4.5-4 9M16 3c0 4.5-4 5.5-4 9s4 4.5 4 9',
    'M8.5 20.5h7L12 15.5z',
    true,
  ),
  accepted: icon(`${C}M8 12.5l2.7 2.7L16.5 9.5`, C, true),
  delivered: icon(BOX, BOX_TOP, true),
  completed: icon(STAR, STAR, true),
  dispute: icon(
    'M12 4v16M8 20h8M5 7h14M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0z',
    'M2 13a3 3 0 0 0 6 0zM16 13a3 3 0 0 0 6 0z',
    false,
  ),
  resolved: icon(`${BUBBLE}M8.5 10.5l2.3 2.3 4.7-4.6`, BUBBLE, true),
  declined: icon(`${C}M9 9l6 6M15 9l-6 6`, C, false),
  cancelled: icon(`${C}M5.6 5.6l12.8 12.8`, C, false),
  review: icon(EYE, PUPIL, true),
  processing: icon('M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5', PUPIL, true),
  failed: icon(`${WARN}M12 9v4M12 17h.01`, WARN, false),
  expired: icon(`${C}M12 7v5l3 2`, C, false),
  noShow: icon(`${USER}M17 8l4 4M21 8l-4 4`, HEAD, false),
  notDelivered: icon(BOX, BOX_TOP, false),
  quality: icon(STAR, 'M12 3l2.6 5.5 6 .8-4.4 4.1 1.1 6L12 16.5z', false),
  mismatch: icon('M5 9h14M5 15h14M16 5L8 19', 'M5 9h14v6H5z', false),
  other: icon(`${C}M8 12h.01M12 12h.01M16 12h.01`, C, false),
  active: icon(`${USER}M16 11l2 2 4-4`, HEAD, true),
  suspended: icon(`${USER}M16 8l5 5`, HEAD, false),
  paused: icon(`${C}M10 9v6M14 9v6`, C, true),
  archived: icon('M3 4h18v4H3zM5 8v12h14V8M10 12h4', 'M3 4h18v4H3z', false),
  hidden: icon(
    'M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3 3.7M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.8 9.8 0 0 0 4.4-1',
    PUPIL,
    false,
  ),
  mail: icon('M4 6h16v12H4zM4 7l8 6 8-6', 'M4 6h16v12H4z', true),
  required: icon(`${C}M12 8v5M12 16h.01`, C, true),
  popular: icon(
    'M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-3 2-4.5 2-6.5 1.8 1 3 2.4 3 4.5 0-3 0-5.5 0-8z',
    'M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-3 2-4.5 2-6.5 1.8 1 3 2.4 3 4.5 0-3 0-5.5 0-8z',
    true,
  ),
} satisfies Record<string, LabelIcon>;

export type LabelIconName = keyof typeof LABEL_ICONS;
