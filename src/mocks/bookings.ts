import { bookingId, memberBookingSeeds } from '@/mocks/booking-seeds';
import {
  MOCK_DAY as DAY,
  MOCK_HOUR as HOUR,
  people,
  peopleById,
  toUserSummary,
} from '@/mocks/people';
import type { BookingRole } from '@/features/reviews';
import type { UserSummary } from '@/shared/schemas/user-summary.schema';
import {
  BookingDetailsSchema,
  BookingListItemSchema,
  type BookingAction,
  type BookingDetails,
  type BookingListItem,
  type BookingStatus,
} from '@/features/bookings';

type BookingEvent = BookingDetails['events'][number];
type BookingServiceType = BookingDetails['serviceType'];

/*
 * Fake bookings of the logged-in member, seen from their side: one receiver booking and one
 * provider booking per status (+ extra PENDING requests). Kept in memory, so actions
 * (2.4) change them until the page reloads. Dates are relative to now.
 */

const at = (offsetMs: number) => new Date(Date.now() + offsetMs).toISOString();
const uuid = (prefix: string, n: number) => `${prefix}-${String(n).padStart(12, '0')}`;

/** Which actions each side may take per status (SRS 9.10). REVIEW is added when not reviewed. */
export function allowedFor(status: BookingStatus, role: BookingRole, type: BookingServiceType) {
  const provider = role === 'PROVIDER';
  const map: Record<BookingStatus, BookingAction[]> = {
    PENDING: provider ? ['ACCEPT', 'DECLINE'] : ['CANCEL'],
    ACCEPTED: provider
      ? [...(type === 'SESSION' ? (['SET_SCHEDULE'] as const) : []), 'DELIVER', 'CANCEL']
      : ['CANCEL'],
    DELIVERED: provider ? [] : ['CONFIRM', 'REQUEST_CHANGES', 'DISPUTE'],
    DISPUTED: provider ? ['RESPOND_TO_DISPUTE'] : [],
    COMPLETED: ['REVIEW'],
    RESOLVED: ['REVIEW'],
    DECLINED: [],
    CANCELLED: [],
  };
  return map[status];
}

/** Statuses a booking went through to reach `status` (for the history). */
const PATHS: Record<BookingStatus, [string, BookingStatus][]> = {
  PENDING: [],
  ACCEPTED: [['ACCEPTED', 'ACCEPTED']],
  DECLINED: [['DECLINED', 'DECLINED']],
  CANCELLED: [
    ['ACCEPTED', 'ACCEPTED'],
    ['CANCELLED', 'CANCELLED'],
  ],
  DELIVERED: [
    ['ACCEPTED', 'ACCEPTED'],
    ['DELIVERED', 'DELIVERED'],
  ],
  COMPLETED: [
    ['ACCEPTED', 'ACCEPTED'],
    ['DELIVERED', 'DELIVERED'],
    ['CONFIRMED', 'COMPLETED'],
  ],
  DISPUTED: [
    ['ACCEPTED', 'ACCEPTED'],
    ['DELIVERED', 'DELIVERED'],
    ['DISPUTED', 'DISPUTED'],
  ],
  RESOLVED: [
    ['ACCEPTED', 'ACCEPTED'],
    ['DELIVERED', 'DELIVERED'],
    ['DISPUTED', 'DISPUTED'],
    ['RESOLVED', 'RESOLVED'],
  ],
};

/** Phone and WhatsApp are shared only while the booking is open (BOOK-09). */
export const CONTACT_STATUSES: BookingStatus[] = ['ACCEPTED', 'DELIVERED', 'DISPUTED'];

export function withContact(booking: BookingDetails): BookingDetails {
  const visible = CONTACT_STATUSES.includes(booking.status);
  const phone = visible ? (peopleById.get(booking.otherParty.id)?.phone ?? null) : null;
  return {
    ...booking,
    otherParty: {
      ...booking.otherParty,
      phone,
      whatsappUrl: phone ? `https://wa.me/${phone.slice(1)}` : null,
    },
  };
}

function build(seed: (typeof memberBookingSeeds)[number]): BookingDetails {
  const id = bookingId(seed.n);
  const { service } = seed;
  const createdMs = -seed.ageMs;
  const step = seed.ageMs / (PATHS[seed.status].length + 1);
  const myRole = seed.role;
  const actorOf = (action: string): BookingEvent['actorRole'] =>
    ['ACCEPTED', 'DECLINED', 'DELIVERED', 'SCHEDULE_SET'].includes(action)
      ? 'PROVIDER'
      : action === 'RESOLVED'
        ? 'ADMIN'
        : 'RECEIVER';
  let previous: BookingStatus = 'PENDING';
  const events: BookingEvent[] = [
    {
      id: `${id}-e0`,
      action: 'CREATED',
      fromStatus: null,
      toStatus: 'PENDING',
      actorRole: 'RECEIVER',
      actor: myRole === 'RECEIVER' ? toUserSummary(people.member) : toUserSummary(seed.other),
      note: null,
      createdAt: at(createdMs),
    },
    ...PATHS[seed.status].map(([action, toStatus], i): BookingEvent => {
      const event: BookingEvent = {
        id: `${id}-e${i + 1}`,
        action,
        fromStatus: previous,
        toStatus,
        actorRole: actorOf(action),
        actor: toUserSummary(
          actorOf(action) === 'ADMIN'
            ? people.admin
            : actorOf(action) === myRole
              ? people.member
              : seed.other,
        ),
        note: null,
        createdAt: at(createdMs + step * (i + 1)),
      };
      previous = toStatus;
      return event;
    }),
  ];
  const eventAt = (status: BookingStatus) =>
    events.find((e) => e.toStatus === status)?.createdAt ?? null;
  const isSession = service.type === 'SESSION';
  const accepted = eventAt('ACCEPTED');
  return withContact({
    id,
    status: seed.status,
    serviceId: service.id,
    serviceTitle: service.title,
    serviceType: service.type,
    categoryId: service.category.id,
    durationMinutes: service.durationMinutes,
    deliveryDays: service.deliveryDays,
    pricePoints: service.pricePoints,
    note: seed.note,
    scheduledAt:
      isSession && accepted && seed.status !== 'ACCEPTED' ? at(createdMs + step * 1.5) : null,
    dueAt:
      service.deliveryDays && accepted
        ? new Date(Date.parse(accepted) + service.deliveryDays * DAY).toISOString()
        : null,
    deliveryNote: eventAt('DELIVERED')
      ? isSession
        ? 'أرسلت ملخص الجلسة والتمرين المتفق عليه.'
        : 'رفعت الملفات النهائية وأرسلت رابطها في المحادثة.'
      : null,
    deliveryLinks: [],
    changeRequestsCount: 0,
    lastChangeRequestNote: null,
    declineReason: seed.status === 'DECLINED' ? 'جدولي ممتلئ هذا الشهر.' : null,
    cancelledBy: seed.status === 'CANCELLED' ? 'RECEIVER' : null,
    cancelReason: seed.status === 'CANCELLED' ? 'لم نتفق على موعد.' : null,
    expiresAt: seed.expiresInHours ? at(seed.expiresInHours * HOUR) : null,
    autoCompleteAt: seed.status === 'DELIVERED' ? at(createdMs + 2 * step + 3 * DAY) : null,
    acceptedAt: accepted,
    deliveredAt: eventAt('DELIVERED'),
    completedAt: eventAt('COMPLETED'),
    cancelledAt: eventAt('CANCELLED'),
    createdAt: at(createdMs),
    updatedAt: events[events.length - 1].createdAt,
    myRole,
    otherParty: { ...toUserSummary(seed.other), phone: null, whatsappUrl: null },
    allowedActions: allowedFor(seed.status, myRole, service.type),
    disputeId: eventAt('DISPUTED') ? uuid('d15b07e5-0000-4000-8000', seed.n) : null,
    myReviewSubmitted: false,
    events,
  });
}

/** In-memory store, newest first. */
export const mockBookings: BookingDetails[] = memberBookingSeeds
  .map((seed) => BookingDetailsSchema.parse(build(seed)))
  .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

/** A list row: the same booking without the detail-only fields (Zod drops unknown keys). */
export const toListItem = (b: BookingDetails): BookingListItem => BookingListItemSchema.parse(b);

/** The bits of `GET /services/{id}` the fake `POST /bookings` needs for its snapshot. */
export type BookedService = {
  id: string;
  title: string;
  type: BookingServiceType;
  categoryId: string;
  durationMinutes: number | null;
  deliveryDays: number | null;
  pricePoints: number;
  provider: UserSummary;
};

/** A new booking as `POST /bookings` returns it: PENDING, points held, 48h to answer (BOOK-04). */
export function newPendingBooking(service: BookedService, note: string): BookingDetails {
  const now = at(0);
  const id = crypto.randomUUID();
  return {
    id,
    status: 'PENDING',
    serviceId: service.id,
    serviceTitle: service.title,
    serviceType: service.type,
    categoryId: service.categoryId,
    durationMinutes: service.durationMinutes,
    deliveryDays: service.deliveryDays,
    pricePoints: service.pricePoints,
    note,
    scheduledAt: null,
    dueAt: null,
    deliveryNote: null,
    deliveryLinks: [],
    changeRequestsCount: 0,
    lastChangeRequestNote: null,
    declineReason: null,
    cancelledBy: null,
    cancelReason: null,
    expiresAt: at(48 * HOUR),
    autoCompleteAt: null,
    acceptedAt: null,
    deliveredAt: null,
    completedAt: null,
    cancelledAt: null,
    createdAt: now,
    updatedAt: now,
    myRole: 'RECEIVER',
    otherParty: { ...service.provider, phone: null, whatsappUrl: null },
    allowedActions: allowedFor('PENDING', 'RECEIVER', service.type),
    disputeId: null,
    myReviewSubmitted: false,
    events: [
      {
        id: `${id}-e0`,
        action: 'CREATED',
        fromStatus: null,
        toStatus: 'PENDING',
        actorRole: 'RECEIVER',
        actor: null,
        note: null,
        createdAt: now,
      },
    ],
  };
}

/** Open = still holding points for the receiver (BOOK-16: one open booking per service). */
export const OPEN_STATUSES: BookingStatus[] = ['PENDING', 'ACCEPTED', 'DELIVERED', 'DISPUTED'];
