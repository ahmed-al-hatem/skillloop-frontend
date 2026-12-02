import type { Payment, PaymentStatus } from '../schemas/payment.schema';
import { mockCheckouts, mockPayments } from './payments.data';
import { mockTransactions } from './transactions.data';
import { mockWallets } from './wallet.data';

/**
 * The fake checkout sends the browser to a new page, which restarts MSW with fresh in-memory data.
 * Payments started there are kept in sessionStorage and replayed on load, so the result page
 * still finds them.
 */
const KEY = '__mockCheckouts';

type Stored = {
  userId: string;
  payment: Payment;
  outcome: Exclude<PaymentStatus, 'PENDING'> | null;
  pendingPolls: number;
};

function read(): Stored[] {
  try {
    return JSON.parse(window.sessionStorage.getItem(KEY) ?? '[]') as Stored[];
  } catch {
    return [];
  }
}

const stored = read();

function save() {
  window.sessionStorage.setItem(KEY, JSON.stringify(stored));
}

/** Adds a paid purchase to the member's balance and history, like the webhook would. */
export function creditPurchase(payment: Payment, userId: string) {
  const wallet = (mockWallets[userId] ??= { pointsAvailable: 0, pointsHeld: 0 });
  wallet.pointsAvailable += payment.points;
  (mockTransactions[userId] ??= []).unshift({
    id: `tx-${payment.id}`,
    type: 'PURCHASE',
    availableChange: payment.points,
    heldChange: 0,
    availableAfter: wallet.pointsAvailable,
    heldAfter: wallet.pointsHeld,
    bookingId: null,
    paymentId: payment.id,
    note: payment.package.nameAr,
    createdAt: payment.paidAt ?? payment.createdAt,
  });
}

/** Records a payment started through the fake checkout. */
export function storeCheckout(entry: Stored) {
  stored.unshift(entry);
  save();
  (mockPayments[entry.userId] ??= []).unshift(entry.payment);
  if (entry.outcome)
    mockCheckouts.set(entry.payment.id, {
      userId: entry.userId,
      outcome: entry.outcome,
      pendingPolls: entry.pendingPolls,
    });
}

/** Keeps a settled payment's new status across reloads. */
export function storeSettled(payment: Payment) {
  const entry = stored.find((s) => s.payment.id === payment.id);
  if (!entry) return;
  entry.payment = payment;
  entry.outcome = null;
  save();
}

// Replay this tab's earlier checkouts (oldest first, so the newest ends up on top).
for (const entry of [...stored].reverse()) {
  (mockPayments[entry.userId] ??= []).unshift(entry.payment);
  if (entry.outcome)
    mockCheckouts.set(entry.payment.id, {
      userId: entry.userId,
      outcome: entry.outcome,
      pendingPolls: entry.pendingPolls,
    });
  else if (entry.payment.status === 'PAID') creditPurchase(entry.payment, entry.userId);
}
