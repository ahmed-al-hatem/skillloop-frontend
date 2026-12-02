import type { TransactionType, WalletTransaction } from '../schemas/transaction.schema';

type Entry = {
  type: TransactionType;
  available: number;
  held: number;
  at: string;
  note: string | null;
  booking?: boolean;
  payment?: string;
};

const MEMBER_ID = '3f6c2a9e-8b1d-4c7a-9e2f-1a2b3c4d5e6f';

const e = (
  type: TransactionType,
  available: number,
  held: number,
  at: string,
  note: string | null,
  extra: Pick<Entry, 'booking' | 'payment'> = { booking: true },
): Entry => ({ type, available, held, at, note, ...extra });

const none = {};

/** member@skillloop.test, oldest first. Ends at 150 available / 25 held (see `wallet.data.ts`). */
const memberEntries: Entry[] = [
  e('WELCOME_BONUS', 100, 0, '2026-10-20T09:00:00Z', null, none),
  e('FIRST_SERVICE_BONUS', 50, 0, '2026-10-22T12:00:00Z', 'محادثة إنجليزية للمبتدئين', none),
  e('PURCHASE', 220, 0, '2026-10-28T13:05:00Z', 'باقة البداية', {
    payment: 'b1a2c3d4-0001-4a5b-8c6d-7e8f9a0b1c2d',
  }),
  e('BOOKING_HOLD', -120, 120, '2026-11-02T16:32:00Z', 'مراجعة كود React مباشرة'),
  e('BOOKING_PAYMENT', 0, -120, '2026-11-06T10:20:00Z', 'مراجعة كود React مباشرة'),
  e('BOOKING_EARNING', 80, 0, '2026-11-08T20:10:00Z', 'محادثة إنجليزية · لينا حداد'),
  e('BOOKING_HOLD', -70, 70, '2026-11-12T09:12:00Z', 'درس طبخ شامي'),
  e(
    'BOOKING_REFUND',
    70,
    -70,
    '2026-11-14T18:45:00Z',
    'أُلغي «درس طبخ شامي» فعادت النقاط إلى المتاح',
  ),
  e('BOOKING_HOLD', -150, 150, '2026-11-16T11:00:00Z', 'تعليق صوتي لإعلان 30 ثانية'),
  e('BOOKING_PAYMENT', 0, -150, '2026-11-20T10:20:00Z', 'تعليق صوتي لإعلان 30 ثانية'),
  e('BOOKING_EARNING', 120, 0, '2026-11-21T21:00:00Z', 'ترجمة تقنية · ديما سعيد'),
  e('BOOKING_HOLD', -160, 160, '2026-11-23T14:00:00Z', 'تصميم شعار لمشروع ناشئ'),
  e('BOOKING_PAYMENT', 0, -160, '2026-11-27T13:00:00Z', 'تصميم شعار لمشروع ناشئ'),
  e('VERIFIED_BADGE_BONUS', 35, 0, '2026-11-28T12:00:00Z', null, none),
  e('BOOKING_HOLD', -25, 25, '2026-11-30T09:12:00Z', 'حصة جيتار للمبتدئين'),
];

/** Fake ids in a UUID shape. */
const uuid = (prefix: string, i: number) =>
  `${prefix}-${String(i).padStart(4, '0')}-4a5b-8c6d-7e8f9a0b1c2d`;

/** Running balances, the way the backend stores `availableAfter` / `heldAfter`. Newest first. */
function build(entries: Entry[]): WalletTransaction[] {
  let available = 0;
  let held = 0;
  return entries
    .map((entry, i) => {
      available += entry.available;
      held += entry.held;
      return {
        id: uuid('7d1e0f2a', i + 1),
        type: entry.type,
        availableChange: entry.available,
        heldChange: entry.held,
        availableAfter: available,
        heldAfter: held,
        bookingId: entry.booking ? uuid('c4b3a291', i + 1) : null,
        paymentId: entry.payment ?? null,
        note: entry.note,
        createdAt: entry.at,
      };
    })
    .reverse();
}

/** Fake transactions per member id (accounts in `features/auth/mocks/auth.data.ts`). */
export const mockTransactions: Record<string, WalletTransaction[]> = {
  [MEMBER_ID]: build(memberEntries),
};
