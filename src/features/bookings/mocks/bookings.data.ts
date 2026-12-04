import type { BookingRole } from '@/features/reviews';
import type { UserSummary } from '@/shared/schemas/user-summary.schema';
import {
  BookingListItemSchema,
  type BookingAction,
  type BookingDetails,
  type BookingEvent,
  type BookingListItem,
  type BookingServiceType,
  type BookingStatus,
} from '../schemas/booking.schema';

/*
 * Fake bookings of the logged-in member, seen from their side: one receiver booking and one
 * provider booking per status (+ extra PENDING requests). Kept in memory, so actions
 * (2.4) change them until the page reloads. Dates are relative to now.
 */

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const at = (offsetMs: number) => new Date(Date.now() + offsetMs).toISOString();
const uuid = (prefix: string, n: number) => `${prefix}-${String(n).padStart(12, '0')}`;

const person = (n: number, fullName: string, ratingAvg: number, ratingCount: number) => ({
  id: uuid('c41d8e2a-6f3b-4a1c-9d5e', n),
  fullName,
  photoUrl: null,
  ratingAvg,
  ratingCount,
  hasVerifiedBadge: n % 3 === 0,
});

const people = {
  reem: person(1, 'ريم خليل', 4.8, 23),
  samer: person(2, 'سامر حداد', 4.2, 6),
  sara: person(3, 'سارة العتيبي', 4.9, 40),
  ziad: person(4, 'زياد كمال', 4.6, 15),
  noura: person(5, 'نورة القحطاني', 4.7, 18),
  khaled: person(6, 'خالد المطيري', 4.4, 11),
  dana: person(7, 'دانا سمير', 0, 0),
  yousef: person(8, 'يوسف الحربي', 4.5, 8),
} satisfies Record<string, UserSummary>;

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

type Seed = {
  n: number;
  role: BookingRole;
  status: BookingStatus;
  type: BookingServiceType;
  title: string;
  price: number;
  other: UserSummary;
  /** Created this long ago. */
  ageMs: number;
  /** PENDING: hours until auto-cancel. */
  expiresInHours?: number;
};

const s = (
  n: number,
  role: BookingRole,
  status: BookingStatus,
  type: BookingServiceType,
  title: string,
  price: number,
  other: UserSummary,
  ageMs: number,
  expiresInHours?: number,
): Seed => ({ n, role, status, type, title, price, other, ageMs, expiresInHours });

const R = 'RECEIVER';
const P = 'PROVIDER';
const SEEDS: Seed[] = [
  // I booked (receiver)
  s(1, R, 'PENDING', 'SESSION', 'محادثة إنجليزية للمبتدئين', 90, people.reem, 4 * HOUR, 44),
  s(2, R, 'ACCEPTED', 'SESSION', 'حصة جيتار للمبتدئين', 120, people.samer, 2 * DAY),
  s(3, R, 'DELIVERED', 'DELIVERABLE', 'تصميم شعار لمشروع ناشئ', 250, people.sara, 5 * DAY),
  s(4, R, 'COMPLETED', 'SESSION', 'مراجعة سيرة ذاتية', 80, people.ziad, 4 * DAY),
  s(5, R, 'DISPUTED', 'DELIVERABLE', 'تعليق صوتي لإعلان قصير', 150, people.noura, 12 * DAY),
  s(6, R, 'RESOLVED', 'DELIVERABLE', 'ترجمة مقال تقني', 110, people.khaled, 5 * DAY),
  s(7, R, 'DECLINED', 'SESSION', 'أساسيات التصوير بالجوال', 70, people.dana, 15 * DAY),
  s(8, R, 'CANCELLED', 'SESSION', 'تحضير لمقابلة عمل', 100, people.yousef, 25 * DAY),
  // Booked from me (provider)
  s(11, P, 'PENDING', 'SESSION', 'جلسة React للمبتدئين', 120, people.dana, HOUR, 47),
  s(12, P, 'PENDING', 'DELIVERABLE', 'مراجعة كود مشروع Node.js', 200, people.khaled, 43 * HOUR, 5),
  s(13, P, 'ACCEPTED', 'SESSION', 'جلسة React للمبتدئين', 120, people.ziad, 3 * DAY),
  s(14, P, 'ACCEPTED', 'DELIVERABLE', 'صفحة هبوط بـ Tailwind', 300, people.noura, 2 * DAY),
  s(15, P, 'DELIVERED', 'SESSION', 'تهيئة مشروع Vite', 90, people.sara, 4 * DAY),
  s(16, P, 'COMPLETED', 'DELIVERABLE', 'مراجعة كود مشروع Node.js', 200, people.reem, 5 * DAY),
  s(17, P, 'DISPUTED', 'SESSION', 'جلسة React للمبتدئين', 120, people.samer, 8 * DAY),
  s(18, P, 'RESOLVED', 'DELIVERABLE', 'صفحة هبوط بـ Tailwind', 300, people.yousef, 6 * DAY),
  s(19, P, 'DECLINED', 'SESSION', 'تهيئة مشروع Vite', 90, people.reem, 18 * DAY),
  s(20, P, 'CANCELLED', 'DELIVERABLE', 'مراجعة كود مشروع Node.js', 200, people.ziad, 22 * DAY),
];

/** Phone and WhatsApp are shared only while the booking is open (BOOK-09). */
export const CONTACT_STATUSES: BookingStatus[] = ['ACCEPTED', 'DELIVERED', 'DISPUTED'];

const phoneOf = (n: number) => `+96279${String(1000000 + n * 7919).slice(-7)}`;

export function withContact(booking: BookingDetails): BookingDetails {
  const visible = CONTACT_STATUSES.includes(booking.status);
  const phone = visible ? phoneOf(Number(booking.id.slice(-4))) : null;
  return {
    ...booking,
    otherParty: {
      ...booking.otherParty,
      phone,
      whatsappUrl: phone ? `https://wa.me/${phone.slice(1)}` : null,
    },
  };
}

/**
 * Seed `n` → a service in `features/services/mocks/services.data.ts` whose category fits the title
 * (features can't import each other's mocks), so the list shows the right category icon.
 */
const SERVICE_OF: Record<number, number> = {
  1: 4, // languages
  2: 5, // music
  3: 6, // design
  4: 18, // business
  5: 20, // voice-over
  6: 14, // languages
  7: 24, // other
  8: 17, // business
  11: 7, // programming
  12: 11,
  13: 7,
  14: 12,
  15: 12,
  16: 11,
  17: 7,
  18: 12,
  19: 12,
  20: 11,
};
const serviceIdOf = (n: number) =>
  `c41d8a2f-7e3b-4b9c-a015-${String(SERVICE_OF[n] ?? 24).padStart(12, '0')}`;

function build(seed: Seed): BookingDetails {
  const id = uuid('b7e2c9a4-3d1f-4e6b-8a5c', seed.n);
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
      actor: null,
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
        actor: null,
        note: null,
        createdAt: at(createdMs + step * (i + 1)),
      };
      previous = toStatus;
      return event;
    }),
  ];
  const eventAt = (status: BookingStatus) =>
    events.find((e) => e.toStatus === status)?.createdAt ?? null;
  const isSession = seed.type === 'SESSION';
  const accepted = eventAt('ACCEPTED');
  return withContact({
    id,
    status: seed.status,
    serviceId: serviceIdOf(seed.n),
    serviceTitle: seed.title,
    serviceType: seed.type,
    categoryId: uuid('6b1f0c2e-1a4d-4c8e-9f10', isSession ? 3 : 1),
    durationMinutes: isSession ? 60 : null,
    deliveryDays: isSession ? null : 5,
    pricePoints: seed.price,
    note: 'متاح مساء أيام الأسبوع، وأريد التركيز على الأساسيات العملية.',
    scheduledAt:
      isSession && accepted && seed.status !== 'ACCEPTED' ? at(createdMs + seed.ageMs / 2) : null,
    dueAt: !isSession && accepted ? new Date(Date.parse(accepted) + 5 * DAY).toISOString() : null,
    deliveryNote: eventAt('DELIVERED') ? 'أرسلت الملفات على واتساب.' : null,
    deliveryLinks: [],
    changeRequestsCount: 0,
    lastChangeRequestNote: null,
    declineReason: seed.status === 'DECLINED' ? 'جدولي ممتلئ هذا الشهر.' : null,
    cancelledBy: seed.status === 'CANCELLED' ? 'RECEIVER' : null,
    cancelReason: seed.status === 'CANCELLED' ? 'لم نتفق على موعد.' : null,
    expiresAt: seed.expiresInHours ? at(seed.expiresInHours * HOUR) : null,
    autoCompleteAt: seed.status === 'DELIVERED' ? at(2 * DAY) : null,
    acceptedAt: accepted,
    deliveredAt: eventAt('DELIVERED'),
    completedAt: eventAt('COMPLETED'),
    cancelledAt: eventAt('CANCELLED'),
    createdAt: at(createdMs),
    updatedAt: events[events.length - 1].createdAt,
    myRole,
    otherParty: { ...seed.other, phone: null, whatsappUrl: null },
    allowedActions: allowedFor(seed.status, myRole, seed.type),
    disputeId: eventAt('DISPUTED') ? uuid('d15b07e5-0000-4000-8000', seed.n) : null,
    myReviewSubmitted: false,
    events,
  });
}

/** In-memory store, newest first. */
export const mockBookings: BookingDetails[] = SEEDS.map(build).sort((a, b) =>
  b.createdAt.localeCompare(a.createdAt),
);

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
