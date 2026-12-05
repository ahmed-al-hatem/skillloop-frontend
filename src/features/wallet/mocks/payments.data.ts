import { paidPurchases } from '@/mocks/transactions';
import { daysAgo, people } from '@/mocks/people';
import type { Payment, PaymentStatus, PointPackage } from '../schemas/payment.schema';

/** What a fake gateway / admin decides: the final status of a payment. */
export type MockOutcome = Exclude<PaymentStatus, 'PENDING' | 'PENDING_VERIFICATION'>;

const MEMBER_ID = people.member.id;

/** Mock accounts that can't buy yet (see `features/auth/mocks/auth.data.ts`). */
export const mockBuyBlocks: Record<string, 'EMAIL_NOT_VERIFIED' | 'PHONE_REQUIRED'> = {
  // unverified@skillloop.test
  [people.unverified.id]: 'EMAIL_NOT_VERIFIED',
  // google@skillloop.test (no phone)
  [people.google.id]: 'PHONE_REQUIRED',
};

/** Initial packages: Starter 150 = $15, Growth 300 = $25, Scale 600 = $45. */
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
    points: 600,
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
    mockPayment('e5f6a7b8-3402-4c1d-8e2f-3a4b5c6d7e8f', scale, 'PENDING', daysAgo(1 / 48)),
    mockPayment('a1b2c3d4-3388-4c1d-8e2f-3a4b5c6d7e8f', growth, 'FAILED', daysAgo(86)),
    mockPayment('f3e4d5c6-3370-4c1d-8e2f-3a4b5c6d7e8f', starter, 'EXPIRED', daysAgo(112)),
    ...paidPurchases.map(({ id, date, packageCode }) =>
      mockPayment(id, packageCode === 'GROWTH' ? growth : starter, 'PAID', date),
    ),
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
