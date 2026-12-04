import type { TransactionType } from '../schemas/transaction.schema';

/**
 * Two-tone 24×24 icon (same set as the bookings status icons): `path` is the stroke, `accent` a
 * filled shape under it, lime or a soft tint of the text colour.
 */
export type WalletDuoIcon = { path: string; accent: string; lime: boolean };

const TRAY_FILL = 'M4 16h16v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z';
const TRAY = 'M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3';
const BAG = 'M5 8h14l-1.2 12.1a1 1 0 0 1-1 .9H7.2a1 1 0 0 1-1-.9z';

export const WALLET_DUO = {
  all: {
    path: 'M5 4h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM15 4h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM5 14h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1zM15 14h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1z',
    accent: 'M14 4h6v6h-6z',
    lime: true,
  },
  /** Points come into the wallet. */
  earn: { path: `M12 3v11M7.5 9.5L12 14l4.5-4.5${TRAY}`, accent: TRAY_FILL, lime: true },
  /** Points leave to the provider. */
  spend: { path: `M12 14V3M7.5 7.5L12 3l4.5 4.5${TRAY}`, accent: TRAY_FILL, lime: false },
  hold: {
    path: 'M6 11h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1zM8 11V8a4 4 0 0 1 8 0v3M12 15v2',
    accent: 'M5 11h14v10H5z',
    lime: true,
  },
  purchase: { path: `${BAG}M9 8V6a3 3 0 0 1 6 0v2`, accent: BAG, lime: true },
  refund: {
    path: 'M3 12a9 9 0 1 0 2.6-6.4L3 8M3 3v5h5',
    accent: 'M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6z',
    lime: true,
  },
  bonus: {
    path: 'M4 8h16v4H4zM5 12v9h14v-9M12 8v13M12 8C10 4 7 4 7 6s3 2 5 2c2 0 5 0 5-2s-3-2-5 2',
    accent: 'M4 8h16v4H4z',
    lime: true,
  },
  admin: {
    path: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
    accent: 'M16.5 3.5a2.1 2.1 0 0 1 3 3L17 9l-3-3z',
    lime: false,
  },
} satisfies Record<string, WalletDuoIcon>;

/** Icon of each transaction type, for the row tile, the amount pill and the filter chips. */
export const TRANSACTION_DUO: Record<TransactionType, WalletDuoIcon> = {
  BOOKING_EARNING: WALLET_DUO.earn,
  DISPUTE_EARNING: WALLET_DUO.earn,
  BOOKING_PAYMENT: WALLET_DUO.spend,
  PURCHASE: WALLET_DUO.purchase,
  WELCOME_BONUS: WALLET_DUO.bonus,
  FIRST_SERVICE_BONUS: WALLET_DUO.bonus,
  VERIFIED_BADGE_BONUS: WALLET_DUO.bonus,
  BOOKING_HOLD: WALLET_DUO.hold,
  BOOKING_REFUND: WALLET_DUO.refund,
  DISPUTE_REFUND: WALLET_DUO.refund,
  ADMIN_ADJUSTMENT: WALLET_DUO.admin,
};
