import type { Wallet, WalletTransaction } from '@/features/wallet';

/**
 * Wallet balances shared by the auth and wallet mocks. The seeded IDs match the demo accounts.
 */
export const mockWallets: Record<string, Wallet> = {
  // admin@skillloop.test
  '0b8e4a52-3c1d-4f6a-9e7b-2d5c8a1f4e30': { pointsAvailable: 0, pointsHeld: 0 },
  // member@skillloop.test
  '3f6c2a9e-8b1d-4c7a-9e2f-1a2b3c4d5e6f': { pointsAvailable: 150, pointsHeld: 25 },
  // suspended@skillloop.test
  '9a1d7c3e-5b2f-4e8a-8c6d-4f3e2a1b0c9d': { pointsAvailable: 10, pointsHeld: 0 },
};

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
