import { mockBookings } from '@/mocks/bookings';
import type { Notification, NotificationType } from '../schemas/notification.schema';

/*
 * Fake notifications, built from the fake bookings so a click opens a real (fake) booking or
 * dispute. Titles and texts are rendered here like the backend does at read time (plan §3.1), in
 * Arabic only. Dates are relative to now, so the «اليوم / أمس / أقدم» groups always have rows.
 */

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

type Data = Record<string, unknown>;
type Target = Notification['target'];

const name = (data: Data) =>
  typeof data.otherPartyName === 'string' ? data.otherPartyName : 'أحد الأعضاء';
const service = (data: Data) =>
  typeof data.serviceTitle === 'string' ? `«${data.serviceTitle}»` : 'الخدمة';
const points = (data: Data) => (typeof data.points === 'number' ? data.points : 0);

/** The backend's ar renderers, as far as the mock needs them. Missing fields fall back. */
const TEMPLATES: Record<NotificationType, (data: Data) => { title: string; body: string }> = {
  BOOKING_REQUESTED: (d) => ({
    title: 'طلب حجز جديد',
    body: `طلب ${name(d)} خدمة ${service(d)} مقابل ${points(d)} نقطة. اقبل الطلب أو اعتذر عنه.`,
  }),
  BOOKING_ACCEPTED: (d) => ({
    title: 'تم قبول حجزك',
    body: `قبل ${name(d)} حجزك لخدمة ${service(d)}. تواصلا عبر واتساب من صفحة الحجز لترتيب التفاصيل.`,
  }),
  BOOKING_DECLINED: (d) => ({
    title: 'اعتذر مقدّم الخدمة عن حجزك',
    body: `اعتذر ${name(d)} عن ${service(d)}، وأُعيدت نقاطك إلى رصيدك.`,
  }),
  BOOKING_CANCELLED: (d) => ({
    title: 'تم إلغاء الحجز',
    body:
      d.reason === 'SUSPENSION'
        ? `أُلغي حجز ${service(d)} لأن حساب الطرف الآخر موقوف.`
        : `ألغى ${name(d)} حجز ${service(d)}${d.refundedPoints ? `، وأُعيدت ${String(d.refundedPoints)} نقطة إلى رصيدك` : ''}.`,
  }),
  BOOKING_DELIVERED: (d) => ({
    title: 'تم التسليم، بانتظار تأكيدك',
    body: `سلّم ${name(d)} خدمة ${service(d)}. أكّد الاستلام أو اطلب تعديلات خلال 72 ساعة.`,
  }),
  BOOKING_CHANGES_REQUESTED: (d) => ({
    title: 'طُلبت تعديلات على التسليم',
    body: `طلب ${name(d)} تعديلات على ${service(d)}. اطّلع على الملاحظة من صفحة الحجز.`,
  }),
  BOOKING_COMPLETED: (d) => ({
    title: d.role === 'RECEIVER' ? 'اكتمل الحجز، شاركنا تقييمك' : 'اكتمل الحجز ووصلتك النقاط',
    body:
      d.role === 'RECEIVER'
        ? `انتقلت ${points(d)} نقطة إلى ${name(d)} مقابل ${service(d)}. يمكنك كتابة تقييمك خلال يومين.`
        : `أكّد ${name(d)} استلام ${service(d)}، وأُضيفت ${points(d)} نقطة إلى رصيدك.`,
  }),
  BOOKING_EXPIRED: (d) => ({
    title: 'انتهت مهلة الرد على طلبك',
    body: `لم يرد مقدّم الخدمة على طلب ${service(d)} خلال 48 ساعة، وأُعيدت نقاطك إلى رصيدك.`,
  }),
  SESSION_REMINDER: (d) => ({
    title: 'جلستك غداً',
    body: `تذكير بجلسة ${service(d)} مع ${name(d)} خلال 24 ساعة.`,
  }),
  DISPUTE_OPENED: (d) => ({
    title: 'فُتح نزاع على حجز',
    body: `اعترض ${name(d)} على تسليم ${service(d)}. أرسل ردّك من صفحة النزاع.`,
  }),
  DISPUTE_QUEUED: (d) => ({
    title: 'نزاع جديد بانتظار المراجعة',
    body: `فُتح نزاع على ${service(d)}. راجعه من لوحة الإدارة.`,
  }),
  DISPUTE_RESOLVED: (d) => ({
    title: 'صدر القرار في النزاع',
    body: `حُسم النزاع على ${service(d)}، ونصيبك منه ${points(d)} نقطة.`,
  }),
  POINTS_PURCHASED: (d) => ({
    title: `أُضيفت ${points(d)} نقطة إلى رصيدك`,
    body: `نجح الدفع لباقة ${points(d)} نقطة. شكراً لك.`,
  }),
  PAYMENT_FAILED: () => ({
    title: 'لم يكتمل الدفع',
    body: 'لم تُضف أي نقاط ولم يُخصم أي مبلغ. يمكنك المحاولة مرة أخرى من المحفظة.',
  }),
  FIRST_SERVICE_POINTS: (d) => ({
    title: 'هدية أول خدمة',
    body: `أُضيفت ${points(d)} نقطة إلى رصيدك لأنك نشرت أول خدمة لك.`,
  }),
  BADGE_APPROVED: (d) => ({
    title: 'حسابك موثّق الآن',
    body: `تمت الموافقة على شارة التوثيق، وأُضيفت ${typeof d.bonusPoints === 'number' ? d.bonusPoints : 0} نقطة هدية إلى رصيدك.`,
  }),
  BADGE_REJECTED: () => ({
    title: 'لم يُقبل طلب التوثيق',
    body: 'راجع الملاحظات في ملفك الشخصي، ويمكنك التقديم من جديد لاحقاً.',
  }),
  BADGE_REMOVED: () => ({
    title: 'أُزيلت شارة التوثيق',
    body: 'أزالت الإدارة شارة التوثيق من حسابك. التفاصيل في ملفك الشخصي.',
  }),
  SUGGESTION_ACCEPTED: (d) => ({
    title: 'قُبل اقتراحك',
    body: `أُضيف تصنيف «${typeof d.categoryNameAr === 'string' ? d.categoryNameAr : 'جديد'}» الذي اقترحته إلى المنصة.`,
  }),
};

let counter = 0;

function make(
  type: NotificationType,
  agoMs: number,
  data: Data,
  target: Target,
  read: boolean,
): Notification {
  counter += 1;
  const createdAt = new Date(Date.now() - agoMs).toISOString();
  return {
    id: `7c1e5d20-4b8a-4f3e-9d21-${String(counter).padStart(12, '0')}`,
    type,
    ...TEMPLATES[type](data),
    data,
    target,
    readAt: read ? new Date(Date.now() - agoMs + 5 * MINUTE).toISOString() : null,
    createdAt,
  };
}

/** A fake booking of the given side and status, for real ids, titles and names. */
function booking(role: 'PROVIDER' | 'RECEIVER', status?: string) {
  return (
    mockBookings.find((b) => b.myRole === role && (!status || b.status === status)) ??
    mockBookings[0]
  );
}

function bookingData(role: 'PROVIDER' | 'RECEIVER', status?: string, extra: Data = {}) {
  const b = booking(role, status);
  return {
    data: {
      bookingId: b?.id,
      serviceTitle: b?.serviceTitle,
      otherPartyName: b?.otherParty.fullName,
      points: b?.pricePoints,
      ...extra,
    },
    target: b ? { kind: 'BOOKING', id: b.id } : null,
    disputeId: b?.disputeId ?? null,
  };
}

/** A fresh list for one member, newest first. Admins also get the new-dispute alert. */
export function seedNotifications(isAdmin: boolean): Notification[] {
  const n = (
    type: NotificationType,
    ago: number,
    read: boolean,
    { data, target }: { data: Data; target: Target },
  ) => make(type, ago, data, target, read);

  const disputed = bookingData('PROVIDER', 'DISPUTED');
  const resolved = bookingData('RECEIVER', 'RESOLVED', { points: 30 });

  const items = [
    n('BOOKING_REQUESTED', 10 * MINUTE, false, bookingData('PROVIDER', 'PENDING')),
    n('BOOKING_DELIVERED', 2 * HOUR, false, bookingData('RECEIVER', 'DELIVERED')),
    n('SESSION_REMINDER', 4 * HOUR, false, bookingData('RECEIVER', 'ACCEPTED')),
    ...(isAdmin && disputed.disputeId
      ? [
          n('DISPUTE_QUEUED', 5 * HOUR, false, {
            data: { ...disputed.data, disputeId: disputed.disputeId },
            target: { kind: 'DISPUTE', id: disputed.disputeId },
          }),
        ]
      : []),
    n('BOOKING_ACCEPTED', DAY + 2 * HOUR, false, bookingData('RECEIVER', 'ACCEPTED')),
    n('POINTS_PURCHASED', DAY + 5 * HOUR, true, {
      data: { points: 120 },
      target: { kind: 'WALLET', id: null },
    }),
    n(
      'BOOKING_COMPLETED',
      DAY + 8 * HOUR,
      true,
      bookingData('RECEIVER', 'COMPLETED', { role: 'RECEIVER' }),
    ),
    n('DISPUTE_OPENED', 3 * DAY, true, {
      data: { ...disputed.data, disputeId: disputed.disputeId },
      target: disputed.disputeId ? { kind: 'DISPUTE', id: disputed.disputeId } : disputed.target,
    }),
    n('BADGE_APPROVED', 4 * DAY, true, {
      data: { bonusPoints: 50 },
      target: { kind: 'VERIFICATION', id: null },
    }),
    n(
      'BOOKING_CANCELLED',
      5 * DAY,
      true,
      bookingData('RECEIVER', 'CANCELLED', { refundedPoints: 80 }),
    ),
    n('SUGGESTION_ACCEPTED', 6 * DAY, true, {
      data: { decision: 'APPROVED', categoryNameAr: 'الخط العربي', categoryNameEn: 'Calligraphy' },
      target: { kind: 'SERVICES', id: null },
    }),
    n('BOOKING_CHANGES_REQUESTED', 7 * DAY, true, bookingData('PROVIDER', 'DELIVERED')),
    n('DISPUTE_RESOLVED', 8 * DAY, true, {
      data: resolved.data,
      target: resolved.disputeId ? { kind: 'DISPUTE', id: resolved.disputeId } : resolved.target,
    }),
    n('PAYMENT_FAILED', 9 * DAY, true, { data: {}, target: { kind: 'WALLET', id: null } }),
    n('BOOKING_DECLINED', 10 * DAY, true, bookingData('RECEIVER', 'DECLINED')),
    n('BOOKING_EXPIRED', 11 * DAY, true, bookingData('RECEIVER', 'CANCELLED')),
    n('FIRST_SERVICE_POINTS', 12 * DAY, true, {
      data: { points: 30 },
      target: { kind: 'WALLET', id: null },
    }),
    n(
      'BOOKING_COMPLETED',
      13 * DAY,
      true,
      bookingData('PROVIDER', 'COMPLETED', { role: 'PROVIDER' }),
    ),
    n('BADGE_REJECTED', 20 * DAY, true, { data: {}, target: { kind: 'VERIFICATION', id: null } }),
    n('BOOKING_REQUESTED', 21 * DAY, true, bookingData('PROVIDER', 'COMPLETED')),
    n('BOOKING_ACCEPTED', 22 * DAY, true, bookingData('RECEIVER', 'COMPLETED')),
    n('SESSION_REMINDER', 23 * DAY, true, bookingData('RECEIVER', 'COMPLETED')),
    n('BOOKING_DELIVERED', 24 * DAY, true, bookingData('RECEIVER', 'COMPLETED')),
    n('BADGE_REMOVED', 40 * DAY, true, { data: {}, target: { kind: 'PROFILE', id: null } }),
  ];
  return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
