import { adminBookings } from '@/mocks/admin-bookings';
import { daysAgo, roster } from '@/mocks/people';
import { mockServices } from '@/mocks/services';
import { seededTransactions } from '@/mocks/transactions';
import { AdminUserDetailsSchema, TransactionTypeSchema } from '../schemas/member.schema';

export const memberFixtures = roster.map((person, index) => {
  const services = mockServices.filter(({ provider }) => provider.id === person.id);
  const history = seededTransactions[person.id];
  const balance = history[0];
  return AdminUserDetailsSchema.parse({
    id: person.id,
    fullName: person.fullName,
    email: person.email,
    phone: person.phone,
    role: person.admin ? 'ADMIN' : 'USER',
    status: person.suspended ? 'SUSPENDED' : 'ACTIVE',
    emailVerified: person.emailVerified,
    pointsAvailable: balance?.availableAfter ?? 0,
    pointsHeld: balance?.heldAfter ?? 0,
    ratingAvg: person.ratingAvg,
    ratingCount: person.ratingCount,
    createdAt: person.joinedAt,
    lastLoginAt: index % 7 === 5 ? null : daysAgo(index % 39),
    photoUrl: person.photoUrl,
    bio: person.bio,
    city: person.city,
    suspendedReason: person.suspended ? 'تكرّر عدم الرد على المستلمين بعد قبول الحجوزات.' : null,
    suspendedAt: person.suspended ? daysAgo(3) : null,
    completedBookingsCount: services.reduce((sum, { completedCount }) => sum + completedCount, 0),
    activeServicesCount: services.filter(({ status }) => status === 'ACTIVE').length,
    bookingsAsReceiverCount: adminBookings.filter(({ receiver }) => receiver.id === person.id)
      .length,
    bookingsAsProviderCount: adminBookings.filter(({ provider }) => provider.id === person.id)
      .length,
    // The admin endpoint only supports the transaction types in its own contract.
    recentTransactions: history
      .filter(({ type }) => TransactionTypeSchema.safeParse(type).success)
      .slice(0, 20),
  });
});
