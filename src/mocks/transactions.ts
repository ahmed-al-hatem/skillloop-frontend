import type { WalletTransaction } from '@/features/wallet';
import { adminBookings } from './admin-bookings';
import { adminDisputes } from './admin-disputes';
import { daysAgo, people, roster, type MockPerson } from './people';

export const paidPurchases = [
  {
    id: 'b1a2c3d4-0001-4a5b-8c6d-7e8f9a0b1c2d',
    packageCode: 'STARTER',
    points: 150,
    date: daysAgo(137),
    note: 'باقة البداية',
  },
  {
    id: 'c9d0e1f2-3391-4c1d-8e2f-3a4b5c6d7e8f',
    packageCode: 'GROWTH',
    points: 300,
    date: daysAgo(85),
    note: 'باقة النمو',
  },
];

type Movement = Pick<
  WalletTransaction,
  'type' | 'availableChange' | 'heldChange' | 'bookingId' | 'paymentId' | 'note' | 'createdAt'
>;

function history(person: MockPerson, index: number): WalletTransaction[] {
  const movements: Movement[] = [];
  const add = (
    type: Movement['type'],
    availableChange: number,
    heldChange: number,
    createdAt: string,
    note: string | null = null,
    bookingId: string | null = null,
    paymentId: string | null = null,
  ) => movements.push({ type, availableChange, heldChange, createdAt, note, bookingId, paymentId });
  const canEarnWelcome = !person.admin && person.emailVerified && person.id !== people.google.id;

  if (canEarnWelcome) add('WELCOME_BONUS', 150, 0, person.joinedAt);
  if (person.id === people.member.id) {
    add('FIRST_SERVICE_BONUS', 50, 0, daysAgo(74), 'نشر أول خدمة تصميم');
    add('VERIFIED_BADGE_BONUS', 35, 0, daysAgo(106));
    for (const purchase of paidPurchases) {
      const paidAt = new Date(Date.parse(purchase.date) + 60_000).toISOString();
      add('PURCHASE', purchase.points, 0, paidAt, purchase.note, null, purchase.id);
    }
  }

  for (const b of adminBookings) {
    const price = b.pricePoints;
    const label = b.serviceTitle;
    const dispute = adminDisputes.find(({ bookingId }) => bookingId === b.id);
    const isReceiver = b.receiver.id === person.id;
    const isProvider = b.provider.id === person.id;
    if (!isReceiver && !isProvider) continue;

    if (isReceiver) {
      add('BOOKING_HOLD', -price, price, b.createdAt, label, b.id);
      if (b.status === 'CANCELLED' || b.status === 'DECLINED') {
        add('BOOKING_REFUND', price, -price, b.updatedAt, label, b.id);
      }
    }
    if (b.completedAt) {
      if (isReceiver) add('BOOKING_PAYMENT', 0, -price, b.completedAt, label, b.id);
      if (isProvider) add('BOOKING_EARNING', price, 0, b.completedAt, label, b.id);
    }
    if (dispute?.resolvedAt) {
      const refund = Math.round((price * (dispute.receiverPercent ?? 0)) / 100);
      if (isReceiver) add('DISPUTE_REFUND', refund, -price, dispute.resolvedAt, label, b.id);
      if (isProvider && price > refund) {
        add('DISPUTE_EARNING', price - refund, 0, dispute.resolvedAt, label, b.id);
      }
    }
  }

  movements.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  let available = 0;
  let minimum = 0;
  for (const entry of movements) {
    available += entry.availableChange;
    minimum = Math.min(minimum, available);
  }
  const credit = Math.max(-minimum, person.points - available);
  if (credit > 0) {
    movements.splice(Number(canEarnWelcome), 0, {
      type: 'ADMIN_ADJUSTMENT',
      availableChange: credit,
      heldChange: 0,
      createdAt: person.joinedAt,
      note: 'ترحيل رصيد من برنامج التبادل المحلي',
      bookingId: null,
      paymentId: null,
    });
  }

  available = 0;
  let held = 0;
  return movements
    .map((entry, i) => {
      available += entry.availableChange;
      held += entry.heldChange;
      return {
        ...entry,
        id: `7d1e0f2a-0000-4000-8000-${String(index * 1000 + i + 1).padStart(12, '0')}`,
        availableAfter: available,
        heldAfter: held,
      };
    })
    .reverse();
}

export const seededTransactions = Object.fromEntries(
  roster.map((person, index) => [person.id, history(person, index)]),
);
