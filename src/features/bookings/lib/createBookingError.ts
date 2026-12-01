import { ApiRequestError, toApiError } from '@/shared/api/client';
import { UNEXPECTED_RESPONSE } from '../api/bookings.api';
import type { BookingIconName } from './bookingIcons';
import type { MissingActivation } from './bookingEligibility';

/** What the error banner's button does. The booking step maps each one to a handler. */
export type BookingErrorAction = 'retry' | 'login' | 'myBookings' | 'browse' | 'help' | 'close';

/** A banner shown above the confirm button. The note the member typed is kept. */
export type BookingErrorBanner = {
  tone: 'danger' | 'warning' | 'info';
  icon: BookingIconName;
  title: string;
  message: string;
  action: BookingErrorAction | null;
  /** Retrying can't succeed (e.g. the service is gone): the confirm button is disabled. */
  blocksSubmit: boolean;
};

/** How the booking step reacts to a failed `POST /bookings`. */
export type CreateBookingErrorOutcome =
  | { kind: 'insufficient'; pointsNeeded: number | null }
  | { kind: 'inactive'; missing: MissingActivation }
  | { kind: 'fields'; fieldErrors: Record<string, string> }
  | { kind: 'banner'; banner: BookingErrorBanner };

const banner = (b: BookingErrorBanner): CreateBookingErrorOutcome => ({
  kind: 'banner',
  banner: b,
});

/** `INSUFFICIENT_POINTS` → `details: [{ field: "pointsNeeded", value }]` (openapi 1.4). */
function pointsNeededFrom(error: ApiRequestError) {
  const value = error.details?.find((d) => d.field === 'pointsNeeded')?.value;
  return typeof value === 'number' && Number.isInteger(value) && value > 0 ? value : null;
}

/**
 * Maps every failure of `POST /bookings` (codes from openapi.yaml, plus the client's
 * `NETWORK_ERROR` / `UNKNOWN_ERROR` / `UNEXPECTED_RESPONSE`) to what the member sees.
 * Messages are written for people, never raw codes.
 */
export function describeCreateBookingError(raw: unknown): CreateBookingErrorOutcome {
  const error = toApiError(raw);

  switch (error.code) {
    case 'INSUFFICIENT_POINTS':
      return { kind: 'insufficient', pointsNeeded: pointsNeededFrom(error) };
    case 'EMAIL_NOT_VERIFIED':
      return { kind: 'inactive', missing: { email: true, phone: false } };
    case 'PHONE_REQUIRED':
      return { kind: 'inactive', missing: { email: false, phone: true } };
    case 'VALIDATION_ERROR':
      if (error.fieldErrors.note) return { kind: 'fields', fieldErrors: error.fieldErrors };
      return banner({
        tone: 'danger',
        icon: 'alert',
        title: 'لم يُقبل الطلب',
        message: error.message,
        action: 'close',
        blocksSubmit: true,
      });
    case 'UNAUTHENTICATED':
    case 'INVALID_TOKEN':
      return banner({
        tone: 'info',
        icon: 'lock',
        title: 'انتهت جلستك',
        message: 'سجّل دخولك من جديد وستعود إلى هذه الخدمة لتكمل الحجز.',
        action: 'login',
        blocksSubmit: true,
      });
    case 'SERVICE_NOT_AVAILABLE':
    case 'NOT_FOUND':
      return banner({
        tone: 'warning',
        icon: 'ban',
        title: 'هذه الخدمة لم تعد متاحة',
        message: 'أوقفها مقدّمها أو لم يعد بالإمكان حجزها الآن. لم تُحجز أي نقاط.',
        action: 'browse',
        blocksSubmit: true,
      });
    case 'DUPLICATE_OPEN_BOOKING':
      return banner({
        tone: 'info',
        icon: 'calendar',
        title: 'لديك حجز مفتوح لهذه الخدمة',
        message: 'لا يمكن فتح حجز ثانٍ للخدمة نفسها قبل أن ينتهي الحجز الحالي.',
        action: 'myBookings',
        blocksSubmit: true,
      });
    case 'CANNOT_BOOK_OWN_SERVICE':
      return banner({
        tone: 'info',
        icon: 'user',
        title: 'هذه خدمتك',
        message: 'لا يمكنك حجز خدمة تقدّمها أنت.',
        action: 'close',
        blocksSubmit: true,
      });
    case 'ACCOUNT_SUSPENDED':
      return banner({
        tone: 'danger',
        icon: 'shieldX',
        title: 'حسابك موقوف حالياً',
        message: 'لا يمكنك حجز الخدمات الآن. راجع مركز المساعدة لمعرفة السبب.',
        action: 'help',
        blocksSubmit: true,
      });
    case 'RATE_LIMITED':
      return banner({
        tone: 'warning',
        icon: 'clock',
        title: 'محاولات كثيرة',
        message: 'انتظر دقيقة ثم حاول مجدداً.',
        action: null,
        blocksSubmit: false,
      });
    case 'NETWORK_ERROR':
      return banner({
        tone: 'danger',
        icon: 'wifiOff',
        title: 'تعذّر الاتصال بالإنترنت',
        message: 'لم يُرسل الطلب. تحقّق من اتصالك ثم أعد المحاولة، وملاحظتك محفوظة.',
        action: 'retry',
        blocksSubmit: false,
      });
    case UNEXPECTED_RESPONSE:
      return banner({
        tone: 'warning',
        icon: 'help',
        title: 'لم نتأكد من نتيجة الطلب',
        message: 'ربما أُنشئ الحجز. افتح حجوزاتي وتأكد قبل أن تحاول مرة أخرى.',
        action: 'myBookings',
        blocksSubmit: true,
      });
  }

  if (error.status >= 500 || error.code === 'UNKNOWN_ERROR') {
    return banner({
      tone: 'danger',
      icon: 'alert',
      title: 'حدث خطأ من جهتنا',
      message: 'لم يُنشأ الحجز ولم تُحجز أي نقاط. حاول مرة أخرى بعد قليل.',
      action: 'retry',
      blocksSubmit: false,
    });
  }

  // Any other code: the backend's message is already translated.
  return banner({
    tone: 'danger',
    icon: 'alert',
    title: 'لم يُقبل الطلب',
    message: error.message,
    action: 'close',
    blocksSubmit: true,
  });
}
