import type {
  AdminDispute,
  AdminPerson,
  BookingEvent,
  BookingStatus,
  DisputeDecision,
  DisputeReason,
} from '@/admin-features/disputes';
import { mockBookings } from './bookings';
import { seededDisputes } from './disputes';
import {
  MOCK_HOUR as HOUR,
  people,
  peopleById,
  toAdminPerson,
  toUserSummary,
  type MockPerson,
} from './people';
import { getMockService, mockServices } from './services';

const ago = (hours: number) => new Date(Date.now() - hours * HOUR).toISOString();
const uuid = (group: number, n: number) =>
  `${String(group).padStart(8, '0')}-0000-4000-8000-${String(n).padStart(12, '0')}`;

export const mockAdmin = toUserSummary(people.admin);

type Seed = {
  n: number;
  receiver: MockPerson;
  service: number;
  reason: DisputeReason;
  description: string;
  openedHoursAgo: number;
  response?: string;
  resolved?: { decision: DisputeDecision; percent: number; note: string };
};

export const adminMemberBookings = mockBookings.map((booking) => {
  const { myRole, otherParty, events, ...snapshot } = booking;
  const other = peopleById.get(otherParty.id)!;
  const n = Number(booking.id.slice(-4));
  return {
    ...snapshot,
    code: `B-${9000 + n}`,
    receiver: toAdminPerson(myRole === 'RECEIVER' ? people.member : other),
    provider: toAdminPerson(myRole === 'PROVIDER' ? people.member : other),
    events: events.map((event, i) => ({ ...event, id: uuid(8, n * 10 + i) })),
  };
});

const memberDisputes: AdminDispute[] = seededDisputes.map((dispute, i) => {
  const { receiver, provider, events, ...booking } = adminMemberBookings.find(
    ({ id }) => id === dispute.bookingId,
  )!;
  const category = mockServices.find(({ id }) => id === booking.serviceId)!.category;
  const responseDue = new Date(Date.parse(dispute.createdAt) + 48 * HOUR);
  return {
    ...dispute,
    receiver,
    provider,
    booking,
    events,
    resolvedBy: dispute.status === 'RESOLVED' ? mockAdmin : null,
    code: `D-${1060 + i}`,
    category: { id: category.id, name: category.nameAr },
    providerResponseDueAt: responseDue.toISOString(),
    canResolve:
      dispute.status === 'OPEN' &&
      (dispute.providerResponse !== null || responseDue.getTime() <= Date.now()),
  };
});

function buildDispute(s: Seed): AdminDispute {
  const service = getMockService(s.service);
  const receiver = toAdminPerson(s.receiver);
  const provider = toAdminPerson(peopleById.get(service.provider.id)!);
  const bookingId = uuid(2, s.n);
  const openedAt = ago(s.openedHoursAgo);
  const respondedAt = s.response ? ago(s.openedHoursAgo - 6) : null;
  const resolvedAt = s.resolved ? ago(s.openedHoursAgo - 50) : null;
  const status = s.resolved ? 'RESOLVED' : 'OPEN';
  const delivered = s.reason !== 'NOT_DELIVERED' && s.reason !== 'PROVIDER_NO_SHOW';
  const event = (
    i: number,
    action: string,
    fromStatus: BookingStatus | null,
    toStatus: BookingStatus,
    actorRole: BookingEvent['actorRole'],
    actor: AdminPerson,
    hoursBeforeDispute: number,
  ): BookingEvent => ({
    id: uuid(6, s.n * 10 + i),
    action,
    fromStatus,
    toStatus,
    actorRole,
    actor,
    note: null,
    createdAt: ago(s.openedHoursAgo + hoursBeforeDispute),
  });

  return {
    id: uuid(3, s.n),
    bookingId,
    status,
    reason: s.reason,
    description: s.description,
    receiverImages: [`https://picsum.photos/seed/d${s.n}a/800/600`],
    providerResponse: s.response ?? null,
    providerImages: s.response ? [`https://picsum.photos/seed/d${s.n}b/800/600`] : [],
    providerRespondedAt: respondedAt,
    decision: s.resolved?.decision ?? null,
    receiverPercent: s.resolved?.percent ?? null,
    adminNote: s.resolved?.note ?? null,
    resolvedAt,
    createdAt: openedAt,
    receiver,
    provider,
    booking: {
      id: bookingId,
      status: s.resolved ? 'RESOLVED' : 'DISPUTED',
      serviceId: service.id,
      serviceTitle: service.title,
      serviceType: service.type,
      categoryId: service.category.id,
      durationMinutes: service.durationMinutes,
      deliveryDays: service.deliveryDays,
      pricePoints: service.pricePoints,
      note: 'أرجو الالتزام بالموعد المتفق عليه.',
      scheduledAt: service.type === 'SESSION' ? ago(s.openedHoursAgo + 24) : null,
      dueAt: service.deliveryDays ? ago(s.openedHoursAgo + 72 - service.deliveryDays * 24) : null,
      deliveryNote: delivered ? 'التفاصيل مرفقة في محادثة الحجز.' : null,
      deliveryLinks: [],
      changeRequestsCount: 0,
      lastChangeRequestNote: null,
      declineReason: null,
      cancelledBy: null,
      cancelReason: null,
      expiresAt: null,
      autoCompleteAt: null,
      acceptedAt: ago(s.openedHoursAgo + 72),
      deliveredAt: delivered ? ago(s.openedHoursAgo + 12) : null,
      completedAt: null,
      cancelledAt: null,
      createdAt: ago(s.openedHoursAgo + 96),
      updatedAt: resolvedAt ?? openedAt,
    },
    events: [
      event(1, 'CREATED', null, 'PENDING', 'RECEIVER', receiver, 96),
      event(2, 'ACCEPTED', 'PENDING', 'ACCEPTED', 'PROVIDER', provider, 72),
      ...(delivered
        ? [event(3, 'DELIVERED', 'ACCEPTED', 'DELIVERED', 'PROVIDER', provider, 12)]
        : []),
      event(
        4,
        'DISPUTED',
        delivered ? 'DELIVERED' : 'ACCEPTED',
        'DISPUTED',
        'RECEIVER',
        receiver,
        0,
      ),
      ...(s.resolved
        ? [event(5, 'RESOLVED', 'DISPUTED', 'RESOLVED', 'ADMIN', toAdminPerson(people.admin), -50)]
        : []),
    ],
    resolvedBy: s.resolved ? mockAdmin : null,
    code: `D-${1040 + s.n}`,
    category: { id: service.category.id, name: service.category.nameAr },
    providerResponseDueAt: new Date(Date.parse(openedAt) + 48 * HOUR).toISOString(),
    canResolve: !s.resolved && (Boolean(s.response) || s.openedHoursAgo >= 48),
  };
}

const seeds: Seed[] = [
  {
    n: 1,
    receiver: people.aya,
    service: 13,
    reason: 'PROVIDER_NO_SHOW',
    description: 'لم ينضم مقدّم الخدمة إلى مكالمة Zoom في الموعد المتفق عليه.',
    openedHoursAgo: 18,
  },
  {
    n: 2,
    receiver: people.yazan,
    service: 6,
    reason: 'NOT_AS_DESCRIBED',
    description: 'الشعار المسلَّم لا يطابق الوصف المتفق عليه في الطلب.',
    openedHoursAgo: 61,
  },
  {
    n: 7,
    receiver: people.tala,
    service: 4,
    reason: 'POOR_QUALITY',
    description: 'اتفقنا أن نتمرن على محادثة في المطار، لكن أغلب الجلسة كانت قراءةً من الكتاب.',
    openedHoursAgo: 52,
    response: 'التزمت بالخطة المرسلة، والصور مرفقة.',
  },
  {
    n: 8,
    receiver: people.reem,
    service: 33,
    reason: 'OTHER',
    description: 'وصل الملف بصيغة مختلفة عن المطلوبة.',
    openedHoursAgo: 3,
  },
  {
    n: 11,
    receiver: people.kareem,
    service: 14,
    reason: 'NOT_DELIVERED',
    description: 'مرّ الموعد النهائي ولم يصل أي ملف.',
    openedHoursAgo: 20 + 1 / 3,
  },
  {
    n: 3,
    receiver: people.sara,
    service: 12,
    reason: 'POOR_QUALITY',
    description: 'انتهت الجلسة بعد نصف ساعة ولم نراجع المكوّن الذي أرسلته مسبقاً.',
    openedHoursAgo: 10,
  },
  {
    n: 4,
    receiver: people.basel,
    service: 27,
    reason: 'NOT_DELIVERED',
    description: 'مرّ الموعد النهائي ولم يصل أي ملف.',
    openedHoursAgo: 5,
  },
  {
    n: 5,
    receiver: people.mariam,
    service: 41,
    reason: 'OTHER',
    description: 'تم تغيير موعد الجلسة دون إشعار مسبق.',
    openedHoursAgo: 120,
    response: 'أرسلت إشعاراً قبل يوم كامل.',
    resolved: {
      decision: 'SPLIT',
      percent: 50,
      note: 'انتهت الجلسة بعد نصف المدة، لذلك تم تقسيم النقاط مناصفة.',
    },
  },
  {
    n: 6,
    receiver: people.rana,
    service: 42,
    reason: 'PROVIDER_NO_SHOW',
    description: 'ذهبت إلى مكان الورشة في دمشق وانتظرت نصف ساعة. حاولت التواصل مرتين دون رد.',
    openedHoursAgo: 200,
    resolved: {
      decision: 'REFUND_RECEIVER',
      percent: 100,
      note: 'لم يرد مقدّم الخدمة خلال 48 ساعة، فتمت إعادة النقاط كاملة.',
    },
  },
];

export const adminDisputes = [...seeds.map(buildDispute), ...memberDisputes];
