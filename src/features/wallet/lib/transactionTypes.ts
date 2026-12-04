import type { TransactionType, WalletTransaction } from '../schemas/transaction.schema';

/** 24×24 stroke paths from the design (`ProfileMe`, wallet tab). */
export const WALLET_ICONS = {
  plus: 'M12 5v14M5 12h14',
  lock: 'M7 11V7a5 5 0 0 1 10 0v4M5 11h14v10H5z',
  arrow: 'M19 12H5M12 19l-7-7 7-7',
  down: 'M12 5v14M19 12l-7 7-7-7',
  up: 'M12 19V5M5 12l7-7 7 7',
  card: 'M2 5h20v14H2zM2 10h20',
  gift: 'M20 12v10H4V12M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z',
  undo: 'M3 7v6h6M21 17a9 9 0 0 0-15-6.7L3 13',
  edit: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
  wallet:
    'M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4',
} as const;

/** Icon tile colours of the design's kinds. */
const TONES = {
  earn: 'bg-success-muted text-success',
  brand: 'bg-accent text-primary',
  neutral: 'bg-muted text-muted-foreground',
} as const;

/** Arabic label, icon and icon tile colour per transaction type. */
export const TRANSACTION_TYPE: Record<
  TransactionType,
  { label: string; icon: string; tone: string }
> = {
  BOOKING_EARNING: { label: 'نقاط مكتسبة من خدمة', icon: WALLET_ICONS.down, tone: TONES.earn },
  DISPUTE_EARNING: { label: 'نقاط مكتسبة بعد حل نزاع', icon: WALLET_ICONS.down, tone: TONES.earn },
  BOOKING_PAYMENT: {
    label: 'نقاط مستهلكة في حجز مكتمل',
    icon: WALLET_ICONS.up,
    tone: TONES.neutral,
  },
  PURCHASE: { label: 'شراء نقاط', icon: WALLET_ICONS.card, tone: TONES.brand },
  WELCOME_BONUS: { label: 'مكافأة الترحيب', icon: WALLET_ICONS.gift, tone: TONES.brand },
  FIRST_SERVICE_BONUS: { label: 'مكافأة أول خدمة', icon: WALLET_ICONS.gift, tone: TONES.brand },
  VERIFIED_BADGE_BONUS: {
    label: 'مكافأة شارة التوثيق',
    icon: WALLET_ICONS.gift,
    tone: TONES.brand,
  },
  BOOKING_HOLD: { label: 'حجز مؤقت', icon: WALLET_ICONS.lock, tone: TONES.neutral },
  BOOKING_REFUND: { label: 'استرداد نقاط', icon: WALLET_ICONS.undo, tone: TONES.neutral },
  DISPUTE_REFUND: { label: 'استرداد بعد حل نزاع', icon: WALLET_ICONS.undo, tone: TONES.neutral },
  ADMIN_ADJUSTMENT: { label: 'تعديل من الإدارة', icon: WALLET_ICONS.edit, tone: TONES.neutral },
};

/**
 * Filter chips, in the design's order. `GET /wallet/transactions` filters by one `type`, so each
 * chip is one type; the design's «مكافأة» chip (three bonus types) has no single-type query.
 */
export const TRANSACTION_FILTERS: { type: TransactionType; label: string }[] = [
  { type: 'BOOKING_EARNING', label: 'نقاط مكتسبة' },
  { type: 'BOOKING_PAYMENT', label: 'نقاط مستهلكة' },
  { type: 'PURCHASE', label: 'شراء نقاط' },
  { type: 'BOOKING_HOLD', label: 'حجز مؤقت' },
  { type: 'BOOKING_REFUND', label: 'استرداد نقاط' },
];

/**
 * The amount a row shows, taken as is from the API. A hold moves points from available to held,
 * so it shows the held change without a sign; other rows show the available change, or the held
 * change when only held moved (a completed booking consumes held points).
 */
export function transactionAmount(t: WalletTransaction): { value: number; signed: boolean } {
  if (t.type === 'BOOKING_HOLD') return { value: t.heldChange, signed: false };
  return { value: t.availableChange !== 0 ? t.availableChange : t.heldChange, signed: true };
}

const DAY_MS = 86_400_000;

/**
 * Heading of the date group a row falls in: «هذا الأسبوع» (last 7 days), «الأسبوع الماضي»
 * (the 7 before), then the month («نوفمبر 2026»). Rows arrive newest first, so groups stay in order.
 */
export function transactionGroupLabel(iso: string, now = Date.now(), locale = 'ar-u-nu-latn') {
  const days = (now - Date.parse(iso)) / DAY_MS;
  if (days < 7) return 'هذا الأسبوع';
  if (days < 14) return 'الأسبوع الماضي';
  return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(new Date(iso));
}

/** Rows (transactions or payments) split into date groups, in the order they came. */
export function groupByDate<T extends { createdAt: string }>(items: T[], now = Date.now()) {
  const groups: { label: string; items: T[] }[] = [];
  for (const t of items) {
    const label = transactionGroupLabel(t.createdAt, now);
    const last = groups.at(-1);
    if (last?.label === label) last.items.push(t);
    else groups.push({ label, items: [t] });
  }
  return groups;
}
