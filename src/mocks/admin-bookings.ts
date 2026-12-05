import type {
  AdminBookingDetails,
  AdminPerson,
  BookingEvent,
  BookingStatus,
} from '@/admin-features/bookings';
import type { Service } from '@/features/services';
import { adminDisputes, adminMemberBookings } from './admin-disputes';
import {
  MOCK_HOUR as HOUR,
  people,
  peopleById,
  roster,
  toAdminPerson,
  toUserSummary,
} from './people';
import { seededReviews } from './reviews';
import { isMockServiceVisible, mockServices } from './services';

const uuid = (prefix: string, n: number) =>
  `${prefix}-0000-4000-8000-${String(n).padStart(12, '0')}`;

const atTime = (ms: number) => new Date(ms).toISOString();
const services = mockServices.filter(isMockServiceVisible);
const receivers = roster.filter(
  (person) =>
    !person.admin && !person.suspended && person.emailVerified && person.id !== people.member.id,
);

const DONE: BookingStatus[] = ['ACCEPTED', 'DELIVERED'];

/** Statuses each booking went through after PENDING (the last one is its current status). */
const PATHS: Record<BookingStatus, BookingStatus[]> = {
  PENDING: [],
  ACCEPTED: ['ACCEPTED'],
  DECLINED: ['DECLINED'],
  CANCELLED: ['CANCELLED'],
  DELIVERED: DONE,
  COMPLETED: [...DONE, 'COMPLETED'],
  DISPUTED: [...DONE, 'DISPUTED'],
  RESOLVED: [...DONE, 'DISPUTED', 'RESOLVED'],
};

/** Event `action` for a status change (the contract's action names). */
const ACTION: Partial<Record<BookingStatus, string>> = { COMPLETED: 'CONFIRMED' };
const BY_PROVIDER = new Set<BookingStatus>(['ACCEPTED', 'DECLINED', 'DELIVERED']);

const CYCLE = [
  'PENDING',
  'ACCEPTED',
  'DELIVERED',
  'COMPLETED',
  'COMPLETED',
  'CANCELLED',
  'DECLINED',
] satisfies BookingStatus[];

function buildBooking(
  n: number,
  status: BookingStatus,
  service: Service,
  receiver: AdminPerson,
  created: number,
  id = uuid('b0000000', n + 1),
): AdminBookingDetails {
  const provider = toAdminPerson(peopleById.get(service.provider.id)!);
  const path = PATHS[status];
  const step = Math.min(12 * HOUR, (Date.now() - created) / (path.length + 1));
  const at = (status: BookingStatus) => {
    const i = path.indexOf(status);
    return i === -1 ? null : atTime(created + (i + 1) * step);
  };
  const events = (['PENDING', ...path] as BookingStatus[]).map((toStatus, i): BookingEvent => {
    const actorRole =
      toStatus === 'RESOLVED' ? 'ADMIN' : BY_PROVIDER.has(toStatus) ? 'PROVIDER' : 'RECEIVER';
    const actor = actorRole === 'PROVIDER' ? provider : receiver;
    return {
      id: uuid('be000000', n * 10 + i),
      action: i === 0 ? 'CREATED' : (ACTION[toStatus] ?? toStatus),
      fromStatus: i === 0 ? null : (path[i - 2] ?? 'PENDING'),
      toStatus,
      actorRole,
      actor: actorRole === 'ADMIN' ? toUserSummary(people.admin) : actor,
      note: null,
      createdAt: atTime(created + i * step),
    };
  });
  const isSession = service.type === 'SESSION';
  const acceptedAt = at('ACCEPTED');
  const deliveredAt = at('DELIVERED');

  return {
    id,
    code: `B-${8812 - n * 3}`,
    status,
    serviceId: service.id,
    serviceTitle: service.title,
    serviceType: service.type,
    categoryId: service.category.id,
    durationMinutes: service.durationMinutes,
    deliveryDays: service.deliveryDays,
    pricePoints: service.pricePoints,
    note:
      service.type === 'SESSION'
        ? 'أرسلت أمثلة لما أحتاج أن نتدرّب عليه في الجلسة.'
        : 'أرفقت نماذج للمقاس والأسلوب المطلوب في التسليم.',
    scheduledAt: isSession && acceptedAt ? atTime(Date.parse(acceptedAt) + step / 2) : null,
    dueAt:
      service.deliveryDays && acceptedAt
        ? atTime(Date.parse(acceptedAt) + service.deliveryDays * 24 * HOUR)
        : null,
    deliveryNote: deliveredAt && 'تم التسليم، الروابط مرفقة.',
    deliveryLinks: deliveredAt ? ['https://example.com/delivery'] : [],
    changeRequestsCount: 0,
    lastChangeRequestNote: null,
    declineReason: status === 'DECLINED' ? 'لا يتوفر وقت هذا الأسبوع.' : null,
    cancelledBy: status === 'CANCELLED' ? 'RECEIVER' : null,
    cancelReason: status === 'CANCELLED' ? 'تغيّرت الخطة.' : null,
    expiresAt: status === 'PENDING' ? atTime(created + 48 * HOUR) : null,
    autoCompleteAt:
      status === 'DELIVERED' && deliveredAt ? atTime(Date.parse(deliveredAt) + 72 * HOUR) : null,
    acceptedAt: at('ACCEPTED'),
    deliveredAt,
    completedAt: at('COMPLETED'),
    cancelledAt: at('CANCELLED'),
    createdAt: events[0].createdAt,
    updatedAt: events[events.length - 1].createdAt,
    receiver,
    provider,
    disputeId: null,
    events,
  };
}

const additionalBookings = Array.from({ length: 34 }, (_, n) => {
  const status = CYCLE[n % CYCLE.length];
  const options =
    status === 'COMPLETED' ? services.filter(({ completedCount }) => completedCount > 0) : services;
  const service = options[(n * 7) % options.length];
  const receiver = receivers.filter(({ id }) => id !== service.provider.id)[
    n % (receivers.length - 1)
  ];
  const hoursAgo = ['PENDING', 'ACCEPTED', 'DELIVERED'].includes(status)
    ? 8 + (n % 30)
    : 110 + n * 55;
  const created = Math.max(
    Date.now() - hoursAgo * HOUR,
    Date.parse(service.createdAt),
    Date.parse(receiver.joinedAt),
  );
  return buildBooking(n, status, service, toAdminPerson(receiver), created);
});

const reviewBookings = seededReviews.map((review, i) => {
  const service = mockServices.find(({ id }) => id === review.serviceId)!;
  const receiver =
    review.reviewerRole === 'PROVIDER' ? people.member : peopleById.get(review.reviewer.id)!;
  const created = Math.max(
    Date.parse(review.createdAt) - (service.deliveryDays ?? 2) * 24 * HOUR,
    Date.parse(service.createdAt),
    Date.parse(receiver.joinedAt),
  );
  return buildBooking(
    40 + i,
    'COMPLETED',
    service,
    toAdminPerson(receiver),
    created,
    review.bookingId,
  );
});

export const adminBookings: AdminBookingDetails[] = [
  ...adminMemberBookings,
  ...additionalBookings,
  ...reviewBookings,
  ...adminDisputes
    .filter(({ bookingId }) => !adminMemberBookings.some(({ id }) => id === bookingId))
    .map(({ id, code, booking, receiver, provider, events }) => ({
      ...booking,
      code: code?.replace('D-', 'B-'),
      receiver,
      provider,
      events,
      disputeId: id,
    })),
].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
