import type { ButtonProps } from '@/shared/components/ui/Button';
import type { BookingAction, BookingListItem } from '../schemas/booking.schema';
import type { DialogIconName, FactIconName } from './dialogIcons';

/** What an action dialog needs to know about the booking (a list row or the details). */
export type ActionTarget = Pick<
  BookingListItem,
  'id' | 'serviceId' | 'serviceTitle' | 'serviceType' | 'pricePoints' | 'myRole' | 'otherParty'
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

export type DialogFact = {
  icon: FactIconName;
  tone: 'accent' | 'muted';
  text: string;
  emphasis?: string;
};

export type ConfirmCopy = {
  icon: DialogIconName;
  title: string;
  lead: string;
  /** What the dialog shows under the lead: the service card, or the points moving to the provider. */
  visual: 'service' | 'transfer';
  facts: DialogFact[];
  /** A quiet line under the buttons. */
  footnote?: string;
  confirmLabel: string;
  /** Toast after success: title and description. */
  done: [string, string];
  /** `high`: final and costly for the other side, so a red confirm button. */
  risk: 'medium' | 'high';
};

const fact = (
  icon: FactIconName,
  tone: DialogFact['tone'],
  text: string,
  emphasis?: string,
): DialogFact => ({ icon, tone, text, emphasis });

/** Confirmation copy for the one-click actions (design «نوافذ التأكيد»). */
export function confirmCopy(
  action: 'ACCEPT' | 'DECLINE' | 'CANCEL' | 'DELIVER' | 'CONFIRM',
  b: ActionTarget,
): ConfirmCopy {
  const who = b.otherParty.fullName;
  const session = b.serviceType === 'SESSION';
  const points = `${b.pricePoints} نقطة`;
  const provider = b.myRole === 'PROVIDER';

  switch (action) {
    case 'ACCEPT':
      return {
        icon: 'accept',
        title: `تقبل طلب ${who}؟`,
        lead: session
          ? 'بعد القبول، اتفق معه على موعد الجلسة وسجّله في الحجز.'
          : 'بعد القبول يظهر رقمك له وتبدأ مهلة التسليم.',
        visual: 'service',
        facts: [
          fact(
            'time',
            'accent',
            `تحصل على النقاط عندما يؤكّد ${who} الإتمام، أو تلقائياً إن لم يرد بعد التسليم.`,
          ),
        ],
        confirmLabel: 'نعم، اقبل الطلب',
        done: ['قُبل الطلب', session ? `حدّد الموعد بعد الاتفاق مع ${who}.` : 'بدأت مهلة التسليم.'],
        risk: 'medium',
      };
    case 'DECLINE':
      return {
        icon: 'decline',
        title: `ترفض طلب ${who}؟`,
        lead: 'لا بأس إن لم يناسبك الوقت.',
        visual: 'service',
        facts: [
          fact('points', 'accent', `تعود ${points} إلى رصيد ${who} المتاح.`, points),
          fact('lock', 'muted', 'لا يمكن التراجع عن الرفض بعد تأكيده.'),
        ],
        confirmLabel: 'نعم، ارفض الطلب',
        done: ['رُفض الطلب', `عادت النقاط إلى رصيد ${who}.`],
        risk: 'high',
      };
    case 'CANCEL':
      return {
        icon: 'cancel',
        title: provider ? 'تلغي هذا الحجز؟' : 'تلغي طلبك؟',
        lead: `يتوقف الحجز ويظهر الإلغاء لدى ${who}.`,
        visual: 'service',
        facts: [
          fact(
            'points',
            'accent',
            provider
              ? `تعود ${points} المحجوزة إلى الرصيد المتاح للعميل.`
              : `تعود ${points} المحجوزة إلى رصيدك المتاح.`,
            points,
          ),
          fact('lock', 'muted', 'لا يمكن التراجع عن الإلغاء.'),
        ],
        confirmLabel: provider ? 'نعم، ألغِ الحجز' : 'نعم، ألغِ الطلب',
        done: ['أُلغي الحجز', 'عادت النقاط المحجوزة إلى الرصيد المتاح.'],
        risk: 'high',
      };
    case 'DELIVER':
      return session
        ? {
            icon: 'deliverSession',
            title: `انتهت الجلسة مع ${who}؟`,
            lead: `نطلب من ${who} تأكيد أن الجلسة تمّت.`,
            visual: 'service',
            facts: [
              fact(
                'time',
                'accent',
                `إن لم يرد، يكتمل الحجز تلقائياً خلال 3 أيام.`,
                'تلقائياً خلال 3 أيام',
              ),
            ],
            confirmLabel: 'علّمها كمُنجزة',
            done: ['عُلّمت الجلسة كمُنجزة', `بانتظار تأكيد ${who}.`],
            risk: 'medium',
          }
        : {
            icon: 'deliverProduct',
            title: `أرسلت العمل إلى ${who}؟`,
            lead: 'تأكّد أن الملفات وصلته، ثم علّم الحجز كمُسلَّم.',
            visual: 'service',
            facts: [
              fact(
                'time',
                'accent',
                `تصلك النقاط حين يؤكّد ${who}، أو تلقائياً خلال 3 أيام إن لم يرد.`,
                'تلقائياً خلال 3 أيام',
              ),
            ],
            confirmLabel: 'أكّد التسليم',
            done: ['أُكّد التسليم', `بانتظار تأكيد ${who}.`],
            risk: 'medium',
          };
    case 'CONFIRM':
      return {
        icon: 'confirm',
        title: session ? 'تمّت الجلسة كما تريد؟' : 'وصلك العمل كما تريد؟',
        lead: `بتأكيدك يكتمل الحجز وتنتقل ${points} من رصيدك المحجوز إلى ${who}.`,
        visual: 'transfer',
        facts: [
          fact('star', 'accent', `بعدها يمكنك تقييم ${who} خلال يومين.`),
          fact('lock', 'muted', 'لا يمكن التراجع بعد التأكيد.'),
        ],
        footnote: session
          ? 'ليس بعد؟ ارجع إلى الحجز، ويمكنك فتح نزاع إن لزم.'
          : 'ليس بعد؟ ارجع إلى الحجز لطلب تعديل أو فتح نزاع.',
        confirmLabel: 'أكّد وحوّل النقاط',
        done: ['اكتمل الحجز', `انتقلت النقاط إلى ${who}. يمكنك تقييمه الآن.`],
        risk: 'medium',
      };
  }
}
