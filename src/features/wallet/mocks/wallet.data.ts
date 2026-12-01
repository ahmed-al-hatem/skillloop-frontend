import type { Wallet } from '../schemas/wallet.schema';

/**
 * Fake balances per member id. The ids are the mock accounts in `features/auth/mocks/auth.data.ts`
 * (features can't import each other's mocks), and the balances match their `pointsAvailable`.
 */
export const mockWallets: Record<string, Wallet> = {
  // admin@skillloop.test
  '0b8e4a52-3c1d-4f6a-9e7b-2d5c8a1f4e30': { pointsAvailable: 0, pointsHeld: 0 },
  // member@skillloop.test
  '3f6c2a9e-8b1d-4c7a-9e2f-1a2b3c4d5e6f': { pointsAvailable: 150, pointsHeld: 25 },
  // suspended@skillloop.test
  '9a1d7c3e-5b2f-4e8a-8c6d-4f3e2a1b0c9d': { pointsAvailable: 10, pointsHeld: 0 },
};
