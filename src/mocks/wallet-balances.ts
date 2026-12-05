import type { Wallet, WalletTransaction } from '@/features/wallet';

import { people } from './people';
import { seededTransactions } from './transactions';

export const mockWallets: Record<string, Wallet> = Object.fromEntries(
  [people.member, people.admin, people.suspended, people.unverified, people.google].map(
    ({ id }) => {
      const last = seededTransactions[id][0];
      return [id, { pointsAvailable: last?.availableAfter ?? 0, pointsHeld: last?.heldAfter ?? 0 }];
    },
  ),
);

/**
 * Welcome points given by the auth mock (register, verify, add phone), per member id. The wallet
 * mock lists them as a `WELCOME_BONUS` transaction when the member has none in its fake history.
 */
export const mockWelcomeBonuses: Record<string, { points: number; at: string }> = {};

/**
 * Points the bookings mock paid to a provider (`BOOKING_EARNING`), newest first, per member id.
 * The wallet mock lists them with the rest of the member's history.
 */
export const mockEarnings: Record<string, WalletTransaction[]> = {};
