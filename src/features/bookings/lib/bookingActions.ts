import type { ButtonProps } from '@/shared/components/ui/Button';
import type { BookingAction, BookingListItem } from '../schemas/booking.schema';

/** What an action dialog needs to know about the booking (a list row or the details). */
export type ActionTarget = Pick<
  BookingListItem,
  'id' | 'serviceType' | 'pricePoints' | 'myRole' | 'otherParty'
>;

/**
 * Actions handled in this feature's dialogs. RESPOND_TO_DISPUTE is a link to the dispute page
 * instead (`BookingDisputeLink`): the provider reads the complaint before replying.
 */
export const STATUS_ACTIONS = [
  'ACCEPT',
  'SET_SCHEDULE',
  'DELIVER',
  'CONFIRM',
  'REQUEST_CHANGES',
  'DECLINE',
  'CANCEL',
  'REVIEW',
  'DISPUTE',
] as const satisfies BookingAction[];
export type StatusAction = (typeof STATUS_ACTIONS)[number];

export const isStatusAction = (a: BookingAction): a is StatusAction =>
  (STATUS_ACTIONS as readonly BookingAction[]).includes(a);

/** Button text and style per action (design `ACT`). */
export function actionButton(
  action: StatusAction,
  b: ActionTarget,
): { label: string; variant: ButtonProps['variant']; danger?: boolean } {
  const session = b.serviceType === 'SESSION';
  const map: Record<
    StatusAction,
    { label: string; variant: ButtonProps['variant']; danger?: boolean }
  > = {
    ACCEPT: { label: 'اقبل الطلب', variant: 'primary' },
    SET_SCHEDULE: { label: 'حدّد الموعد', variant: 'primary' },
    DELIVER: { label: session ? 'علّم الجلسة كمُنجزة' : 'أكّد تسليم العمل', variant: 'primary' },
    CONFIRM: { label: session ? 'أكّد إتمام الجلسة' : 'أكّد الاستلام', variant: 'primary' },
    REQUEST_CHANGES: { label: 'اطلب تعديلاً', variant: 'outline' },
    DECLINE: { label: 'ارفض', variant: 'outline', danger: true },
    CANCEL: {
      label: b.myRole === 'PROVIDER' ? 'إلغاء الحجز' : 'إلغاء الطلب',
      variant: 'outline',
      danger: true,
    },
    REVIEW: { label: 'اكتب تقييماً', variant: 'primary' },
    DISPUTE: { label: 'افتح نزاعاً', variant: 'outline', danger: true },
  };
  return map[action];
}

/** Confirmation copy for the one-click actions (design `bkAct`). */
export function confirmCopy(
  action: 'ACCEPT' | 'DECLINE' | 'CANCEL' | 'DELIVER' | 'CONFIRM',
  b: ActionTarget,
) {
  const who = b.otherParty.fullName;
  const session = b.serviceType === 'SESSION';
  return {
    ACCEPT: {
      title: `قبول طلب ${who}؟`,
      effect: session
        ? 'بعد القبول، اتفق معه على موعد الجلسة وسجّله في الحجز.'
        : 'بعد القبول تبدأ مهلة التسليم.',
      confirmLabel: 'اقبل الطلب',
      done: ['قُبل الطلب', session ? `حدّد الموعد بعد الاتفاق مع ${who}.` : 'بدأت مهلة التسليم.'],
      risk: 'medium',
    },
    DECLINE: {
      title: `رفض طلب ${who}؟`,
      effect: 'تعود نقاطه إلى رصيده المتاح، ولا يمكن التراجع عن الرفض.',
      confirmLabel: 'ارفض الطلب',
      done: ['رُفض الطلب', `عادت النقاط إلى رصيد ${who}.`],
      risk: 'high',
    },
    CANCEL: {
      title: 'إلغاء الحجز؟',
      effect: 'تعود النقاط المحجوزة إلى الرصيد المتاح للعميل. لا يمكن التراجع عن الإلغاء.',
      confirmLabel: 'ألغِ الحجز',
      done: ['أُلغي الحجز', 'عادت النقاط المحجوزة إلى الرصيد المتاح.'],
      risk: 'high',
    },
    DELIVER: session
      ? {
          title: 'تعليم الجلسة كمُنجزة؟',
          effect: `نطلب من ${who} تأكيد الإتمام. إن لم يرد، يكتمل الحجز تلقائياً خلال 3 أيام.`,
          confirmLabel: 'علّمها كمُنجزة',
          done: ['عُلّمت الجلسة كمُنجزة', `بانتظار تأكيد ${who}.`],
          risk: 'medium',
        }
      : {
          title: 'تأكيد تسليم العمل؟',
          effect: `تأكد أنك أرسلت الملفات إلى ${who}. يكتمل الحجز عند تأكيده أو تلقائياً خلال 3 أيام.`,
          confirmLabel: 'أكّد التسليم',
          done: ['أُكّد التسليم', `بانتظار تأكيد ${who}.`],
          risk: 'medium',
        },
    CONFIRM: {
      title: session ? 'تأكيد إتمام الجلسة؟' : 'تأكيد الاستلام؟',
      effect: `تنتقل ${b.pricePoints} نقطة من رصيدك المحجوز إلى ${who}. لا يمكن التراجع بعد التأكيد.`,
      confirmLabel: 'أكّد وحوّل النقاط',
      done: ['اكتمل الحجز', `انتقلت النقاط إلى ${who}. يمكنك تقييمه الآن.`],
      risk: 'medium',
    },
  }[action] as {
    title: string;
    effect: string;
    confirmLabel: string;
    done: [string, string];
    risk: 'medium' | 'high';
  };
}
