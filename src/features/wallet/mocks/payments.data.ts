import type { Payment, PaymentStatus, PointPackage } from '../schemas/payment.schema';

/** What a fake gateway / admin decides: the final status of a payment. */
export type MockOutcome = Exclude<PaymentStatus, 'PENDING' | 'PENDING_VERIFICATION'>;

const MEMBER_ID = '3f6c2a9e-8b1d-4c7a-9e2f-1a2b3c4d5e6f';

/** Mock accounts that can't buy yet (see `features/auth/mocks/auth.data.ts`). */
export const mockBuyBlocks: Record<string, 'EMAIL_NOT_VERIFIED' | 'PHONE_REQUIRED'> = {
  // unverified@skillloop.test
  '5c2e8f1a-7d4b-4a9e-b3c6-8e1f2a3b4c5d': 'EMAIL_NOT_VERIFIED',
  // google@skillloop.test (no phone)
  '7e4a1b9c-2d6f-4c8e-a5b7-1c9d3e5f7a2b': 'PHONE_REQUIRED',
};

/** The contract's initial packages: Starter 150 = $15, Growth 300 = $25, Scale 550 = $45 (as in the design). */
export const mockPackages: PointPackage[] = [
  {
    id: 'a0c1e2f3-0001-4b5c-9d6e-7f8a9b0c1d2e',
    code: 'STARTER',
    nameAr: 'باقة البداية',
    nameEn: 'Starter',
    points: 150,
    priceCents: 1500,
    currency: 'USD',
    sortOrder: 1,
  },
  {
    id: 'a0c1e2f3-0002-4b5c-9d6e-7f8a9b0c1d2e',
    code: 'GROWTH',
    nameAr: 'باقة النمو',
    nameEn: 'Growth',
    points: 300,
    priceCents: 2500,
    currency: 'USD',
    sortOrder: 2,
  },
  {
    id: 'a0c1e2f3-0003-4b5c-9d6e-7f8a9b0c1d2e',
    code: 'SCALE',
    nameAr: 'باقة التوسّع',
    nameEn: 'Scale',
    points: 550,
    priceCents: 4500,
    currency: 'USD',
    sortOrder: 3,
  },
];

const HOUR = 3_600_000;

/** A payment of `pkg` created at `createdAt`, settled the way the backend would. */
export function mockPayment(
  id: string,
  pkg: PointPackage,
  status: PaymentStatus,
  createdAt: string,
  returnTo: string | null = null,
): Payment {
  const created = Date.parse(createdAt);
  return {
    id,
    status,
    package: pkg,
    points: pkg.points,
    priceCents: pkg.priceCents,
    currency: pkg.currency,
    returnTo,
    failureReason: status === 'FAILED' ? 'رفضت البوابة البطاقة' : null,
    expiresAt: new Date(created + HOUR).toISOString(),
    paidAt: status === 'PAID' ? new Date(created + 60_000).toISOString() : null,
    failedAt: status === 'FAILED' ? new Date(created + 60_000).toISOString() : null,
    createdAt,
  };
}

const [starter, growth, scale] = mockPackages;

/** Fake payments per member id, newest first (accounts in `features/auth/mocks/auth.data.ts`). */
export const mockPayments: Record<string, Payment[]> = {
  [MEMBER_ID]: [
    mockPayment('e5f6a7b8-3402-4c1d-8e2f-3a4b5c6d7e8f', scale, 'PENDING', '2026-12-02T06:55:00Z'),
    mockPayment('c9d0e1f2-3391-4c1d-8e2f-3a4b5c6d7e8f', growth, 'PAID', '2026-11-27T10:04:00Z'),
    mockPayment('a1b2c3d4-3388-4c1d-8e2f-3a4b5c6d7e8f', growth, 'FAILED', '2026-11-27T09:58:00Z'),
    mockPayment('f3e4d5c6-3370-4c1d-8e2f-3a4b5c6d7e8f', starter, 'EXPIRED', '2026-11-10T16:30:00Z'),
    mockPayment('b1a2c3d4-0001-4a5b-8c6d-7e8f9a0b1c2d', starter, 'PAID', '2026-10-28T13:04:00Z'),
  ],
};

/**
 * Payments started through the fake checkout, with the result the "gateway" will confirm.
 * `GET /payments/{id}` answers PENDING for the first `pendingPolls` reads, then settles.
 */
export const mockCheckouts = new Map<
  string,
  { userId: string; outcome: MockOutcome; pendingPolls: number }
>();
