import type { TimelineTone } from '@/shared/components/Timeline';
import type { BookingServiceType } from '../schemas/booking.schema';

/** Arabic text per `BookingEvent.action` (openapi.yaml), with the design's wording. */
export function eventLabel(action: string, type: BookingServiceType) {
  const labels: Record<string, string> = {
    CREATED: 'أُرسل الطلب',
    ACCEPTED: 'قُبل الطلب',
    DECLINED: 'رُفض الطلب وعادت النقاط',
    CANCELLED: 'أُلغي الحجز وعادت النقاط',
    EXPIRED: 'أُلغي تلقائياً لعدم الرد وعادت النقاط',
    SCHEDULE_SET: 'حُدّد موعد الجلسة',
    DELIVERED: type === 'SESSION' ? 'عُلّمت الجلسة كمُنجزة' : 'سُلّم العمل',
    CHANGES_REQUESTED: 'طُلب تعديل',
    CONFIRMED: 'اكتمل الحجز وانتقلت النقاط',
    AUTO_COMPLETED: 'اكتمل الحجز تلقائياً وانتقلت النقاط',
    DISPUTED: 'فُتح نزاع',
    RESOLVED: 'حُلّ النزاع',
  };
  return labels[action] ?? action;
}

export function eventTone(action: string): TimelineTone {
  if (['DECLINED', 'CANCELLED', 'EXPIRED', 'DISPUTED'].includes(action)) return 'danger';
  if (['CONFIRMED', 'AUTO_COMPLETED', 'RESOLVED'].includes(action)) return 'success';
  return 'neutral';
}
