import { formatDateTime } from '@/shared/lib/format';
import type { BookingDetails } from '../schemas/booking.schema';
import { hoursLeft, hoursText } from './bookingLabels';
import { STATUS_ICONS, type DuoIconShape } from './statusIcons';

export type BookingCalloutContent = {
  /** `lime`: good news that asks for the member's step (work delivered to them). */
  tone: 'accent' | 'lime';
  icon: DuoIconShape;
  title: string;
  text: string;
  /** Share of the reply window left (0–1), for the pending bar. */
  remaining?: number;
};

type CalloutBooking = Pick<
  BookingDetails,
  | 'status'
  | 'myRole'
  | 'serviceType'
  | 'otherParty'
  | 'expiresAt'
  | 'createdAt'
  | 'autoCompleteAt'
  | 'dueAt'
  | 'scheduledAt'
  | 'disputeId'
>;

/**
 * What happens next, at the top of the booking drawer (design «نوافذ تفاصيل الحجز»). Built only
 * from the booking's own fields; null when there is nothing to say (the dispute card covers
 * disputes that have a page).
 */
export function bookingCallout(b: CalloutBooking, now = Date.now()): BookingCalloutContent | null {
  const provider = b.myRole === 'PROVIDER';
  const session = b.serviceType === 'SESSION';
  const who = b.otherParty.fullName.split(' ')[0] ?? b.otherParty.fullName;

  switch (b.status) {
    case 'PENDING': {
      if (!b.expiresAt) return null;
      const hours = hoursLeft(b.expiresAt, now);
      const total = Date.parse(b.expiresAt) - Date.parse(b.createdAt);
      const remaining =
        total > 0 ? Math.min(1, Math.max(0, (Date.parse(b.expiresAt) - now) / total)) : undefined;
      return provider
        ? {
            tone: 'accent',
            icon: STATUS_ICONS.PENDING,
            title: `طلب جديد من ${who}`,
            text: `يُلغى تلقائياً إن لم ترد خلال ${hoursText(hours, { afterPreposition: true })}.`,
            remaining,
          }
        : {
            tone: 'accent',
            icon: STATUS_ICONS.PENDING,
            title: `${who} لم يرد بعد`,
            text: `يتبقى ${hoursText(hours)}. إن لم يرد، يُلغى الطلب وتعود نقاطك إلى رصيدك.`,
            remaining,
          };
    }
    case 'ACCEPTED': {
      if (session) {
        if (b.scheduledAt)
          return {
            tone: 'accent',
            icon: STATUS_ICONS.ACCEPTED,
            title: 'موعد الجلسة محدّد',
            text: provider
              ? `${formatDateTime(b.scheduledAt)}. بعد انتهاء الجلسة علّمها كمُنجزة ليؤكّدها ${who}.`
              : `${formatDateTime(b.scheduledAt)} مع ${who}.`,
          };
        return provider
          ? {
              tone: 'accent',
              icon: STATUS_ICONS.ACCEPTED,
              title: 'دورك الآن: حدّد الموعد',
              text: `اتفق مع ${who} على موعد الجلسة وسجّله في الحجز.`,
            }
          : {
              tone: 'accent',
              icon: STATUS_ICONS.ACCEPTED,
              title: `قبل ${who} طلبك`,
              text: `اتفقا على موعد الجلسة، ويسجّله ${who} في الحجز.`,
            };
      }
      const due = b.dueAt ? `موعد التسليم ${formatDateTime(b.dueAt)}. ` : '';
      return provider
        ? {
            tone: 'accent',
            icon: STATUS_ICONS.DELIVERED,
            title: 'دورك الآن: سلّم العمل',
            text: `${due}بعد التسليم يراجعه ${who} ويؤكّد الاستلام.`,
          }
        : {
            tone: 'accent',
            icon: STATUS_ICONS.ACCEPTED,
            title: `قبل ${who} طلبك`,
            text: `${due}تراجع العمل بعد تسليمه.`,
          };
    }
    case 'DELIVERED': {
      if (!b.autoCompleteAt) return null;
      const at = formatDateTime(b.autoCompleteAt);
      return provider
        ? {
            tone: 'accent',
            icon: STATUS_ICONS.DELIVERED,
            title: `بانتظار تأكيد ${who}`,
            text: `إن لم يؤكد العميل الاستلام، يكتمل الحجز تلقائياً في ${at} وتصلك النقاط.`,
          }
        : {
            tone: 'lime',
            icon: STATUS_ICONS.DELIVERED,
            title: session ? `علّم ${who} الجلسة كمُنجزة` : `سلّم ${who} العمل!`,
            text: session
              ? `أكّد إتمام الجلسة إن تمّت. إن لم تؤكد، يكتمل الحجز تلقائياً في ${at}.`
              : `راجعه ثم أكّد الاستلام. إن لم تؤكد الاستلام أو تطلب تعديلاً، يكتمل الحجز تلقائياً في ${at}.`,
          };
    }
    case 'DISPUTED':
      if (b.disputeId) return null;
      return {
        tone: 'accent',
        icon: STATUS_ICONS.DISPUTED,
        title: 'نزاع قيد المراجعة',
        text: provider
          ? 'فتح العميل نزاعاً على هذا الحجز. النقاط محجوزة حتى يحسم فريق المنصة الأمر.'
          : 'نزاعك قيد المراجعة لدى فريق المنصة. النقاط محجوزة حتى صدور القرار.',
      };
    default:
      return null;
  }
}
