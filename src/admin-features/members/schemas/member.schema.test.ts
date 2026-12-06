import { describe, expect, it } from 'vitest';
import { memberFixtures } from '../mocks/members.fixtures';
import { AdminUserDetailsSchema } from './member.schema';

describe('AdminUserDetails wallet history', () => {
  it('accepts purchases and both bonuses in a single member response', () => {
    const member = memberFixtures[0];
    const paymentId = '3836197c-9316-49dd-a3e4-20f2237946fb';
    const types = ['PURCHASE', 'FIRST_SERVICE_BONUS', 'VERIFIED_BADGE_BONUS'] as const;
    const recentTransactions = types.map((type) => ({
      id: crypto.randomUUID(),
      type,
      availableChange: 50,
      heldChange: 0,
      availableAfter: 150,
      heldAfter: 0,
      bookingId: null,
      paymentId: type === 'PURCHASE' ? paymentId : null,
      note: null,
      createdAt: '2026-12-06T12:00:00Z',
    }));

    expect(
      AdminUserDetailsSchema.parse({ ...member, recentTransactions }).recentTransactions,
    ).toEqual(recentTransactions);
  });
});
