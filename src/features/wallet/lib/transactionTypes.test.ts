import { describe, expect, it } from 'vitest';
import type { WalletTransaction } from '../schemas/transaction.schema';
import { groupTransactions, transactionGroupLabel } from './transactionTypes';

const NOW = Date.parse('2026-12-04T12:00:00Z');
const daysAgo = (d: number) => new Date(NOW - d * 86_400_000).toISOString();

const tx = (id: string, createdAt: string): WalletTransaction => ({
  id,
  type: 'BOOKING_EARNING',
  availableChange: 10,
  heldChange: 0,
  availableAfter: 10,
  heldAfter: 0,
  bookingId: null,
  paymentId: null,
  note: null,
  createdAt,
});

describe('transactionGroupLabel', () => {
  it('names the last two weeks, then the month', () => {
    expect(transactionGroupLabel(daysAgo(1), NOW)).toBe('هذا الأسبوع');
    expect(transactionGroupLabel(daysAgo(9), NOW)).toBe('الأسبوع الماضي');
    expect(transactionGroupLabel('2026-10-03T10:00:00Z', NOW)).toBe('أكتوبر 2026');
  });
});

describe('groupTransactions', () => {
  it('keeps the API order and starts a group when the label changes', () => {
    const groups = groupTransactions(
      [tx('a', daysAgo(1)), tx('b', daysAgo(3)), tx('c', daysAgo(10)), tx('d', daysAgo(40))],
      NOW,
    );
    expect(groups.map((g) => [g.label, g.items.map((t) => t.id)])).toEqual([
      ['هذا الأسبوع', ['a', 'b']],
      ['الأسبوع الماضي', ['c']],
      ['أكتوبر 2026', ['d']],
    ]);
  });
});
