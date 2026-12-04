import type { ReactNode } from 'react';
import { ErrorState } from '@/shared/components/ErrorState';
import { Timeline } from '@/shared/components/Timeline';
import { Drawer } from '@/shared/components/ui/Drawer';
import { PointsAmount } from '@/shared/components/ui/PointsAmount';
import { Skeleton } from '@/shared/components/ui/Skeleton';
import { StatusBadge } from '@/shared/components/ui/StatusBadge';
import { formatDate, formatDateTime } from '@/shared/lib/format';
import { useBooking } from '../api/bookings.queries';
import { isStatusAction } from '../lib/bookingActions';
import { eventLabel, eventTone } from '../lib/bookingEvents';
import {
  BOOKING_STATUS,
  SERVICE_TYPE_LABEL,
  bookingWhen,
  hoursLeft,
  hoursText,
} from '../lib/bookingLabels';
import type { BookingDetails } from '../schemas/booking.schema';
import { BookingBanner } from './BookingBanner';
import { BookingDetailSection } from './BookingDetailSection';
import { BookingDisputeCard } from './BookingDisputeCard';
import { BookingDisputeLink } from './BookingDisputeLink';
import { BookingFact } from './BookingFact';
import { BookingOtherParty } from './BookingOtherParty';

const NO_ACTIONS: Partial<Record<BookingDetails['status'], string>> = {
  COMPLETED: 'اكتمل هذا الحجز.',
  CANCELLED: 'هذا الحجز ملغى، ولا إجراءات متاحة عليه.',
  DECLINED: 'رُفض هذا الطلب، ولا إجراءات متاحة عليه.',
  RESOLVED: 'حُسم النزاع على هذا الحجز.',
  DISPUTED: 'لا إجراءات متاحة لك الآن على هذا الحجز.',
  DELIVERED: 'بانتظار تأكيد العميل.',
};

export type BookingDetailDrawerProps = {
  bookingId: string | null;
  onClose: () => void;
  /** Action buttons for `booking.allowedActions` (added by the actions feature). */
  renderActions?: (booking: BookingDetails) => ReactNode;
};

/** Booking details in a side drawer: status, other side, facts, notes and history. */
export function BookingDetailDrawer({
  bookingId,
  onClose,
  renderActions,
}: BookingDetailDrawerProps) {
  const query = useBooking(bookingId);
  const b = query.data;
  const provider = b?.myRole === 'PROVIDER';

  function body() {
    if (query.isPending)
      return (
        <div aria-busy="true" aria-label="جارٍ التحميل" className="flex flex-col gap-3">
          <Skeleton className="h-20 w-full rounded-xl" />
          <Skeleton className="h-36 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
        </div>
      );
    if (query.isError || !b)
      return <ErrorState error={query.error} onRetry={() => void query.refetch()} />;
    const when = bookingWhen(b);
    return (
      <div className="flex flex-col gap-3">
        {b.status === 'PENDING' && b.expiresAt && (
          <BookingBanner>
            {provider
              ? `يُلغى تلقائياً إن لم ترد خلال ${hoursText(hoursLeft(b.expiresAt), { afterPreposition: true })}`
              : `ينتظر رد مقدّم الخدمة · المتبقي ${hoursText(hoursLeft(b.expiresAt))}`}
          </BookingBanner>
        )}
        {b.status === 'DELIVERED' && b.autoCompleteAt && (
          <BookingBanner>
            {provider
              ? `إن لم يؤكد العميل الاستلام، يكتمل الحجز تلقائياً في ${formatDateTime(b.autoCompleteAt)} وتصلك النقاط.`
              : `إن لم تؤكد الاستلام أو تطلب تعديلاً، يكتمل الحجز تلقائياً في ${formatDateTime(b.autoCompleteAt)}.`}
          </BookingBanner>
        )}
        {b.disputeId ? (
          <BookingDisputeCard booking={{ ...b, disputeId: b.disputeId }} />
        ) : (
          b.status === 'DISPUTED' && (
            <BookingBanner>
              {provider
                ? 'فتح العميل نزاعاً على هذا الحجز. النقاط محجوزة حتى يحسم فريق المنصة الأمر.'
                : 'نزاعك قيد المراجعة لدى فريق المنصة. النقاط محجوزة حتى صدور القرار.'}
            </BookingBanner>
          )
        )}
        <BookingOtherParty booking={b} />
        <BookingDetailSection title="تفاصيل الحجز">
          <dl className="grid grid-cols-2 gap-2">
            <BookingFact label="النوع">{SERVICE_TYPE_LABEL[b.serviceType]}</BookingFact>
            <BookingFact label="السعر">
              <PointsAmount value={b.pricePoints} />
            </BookingFact>
            <BookingFact label={when.label}>{when.value}</BookingFact>
            {/* A pending booking's main date already is the request date. */}
            {when.label !== 'تاريخ الطلب' && (
              <BookingFact label="تاريخ الطلب">{formatDate(b.createdAt)}</BookingFact>
            )}
          </dl>
        </BookingDetailSection>
        <BookingDetailSection title={provider ? 'ملاحظة العميل' : 'ملاحظتك عند الحجز'}>
          <p className="text-sm/7 text-foreground/85 bidi-plaintext">{b.note}</p>
        </BookingDetailSection>
        {b.lastChangeRequestNote && (
          <BookingDetailSection title="آخر طلب تعديل">
            <p className="rounded-lg border-s-3 border-primary bg-results-band p-3 text-sm/7 bidi-plaintext">
              {b.lastChangeRequestNote}
            </p>
          </BookingDetailSection>
        )}
        {(b.declineReason || b.cancelReason) && (
          <BookingDetailSection title={b.declineReason ? 'سبب الرفض' : 'سبب الإلغاء'}>
            <p className="text-sm/7 text-foreground/85">
              {b.cancelReason === 'EXPIRED'
                ? 'لم يرد مقدّم الخدمة خلال 48 ساعة.'
                : (b.declineReason ?? b.cancelReason)}
            </p>
          </BookingDetailSection>
        )}
        <BookingDetailSection title="الخط الزمني">
          <Timeline
            size="sm"
            events={b.events.map((e) => ({
              id: e.id,
              label: eventLabel(e.action, b.serviceType),
              time: formatDateTime(e.createdAt),
              tone: eventTone(e.action),
            }))}
          />
        </BookingDetailSection>
      </div>
    );
  }

  const actions = b && renderActions && b.allowedActions.some(isStatusAction) && renderActions(b);
  const footer =
    b &&
    (actions || b.disputeId ? (
      <div className="flex flex-wrap items-center gap-2.5">
        <BookingDisputeLink booking={b} />
        {actions}
      </div>
    ) : (
      <span className="text-sm text-muted-foreground">
        {NO_ACTIONS[b.status] ?? 'لا إجراءات متاحة الآن.'}
      </span>
    ));

  return (
    <Drawer
      open={Boolean(bookingId)}
      onOpenChange={(open) => !open && onClose()}
      size="lg"
      className="bg-results-band"
      title={b?.serviceTitle ?? 'تفاصيل الحجز'}
      description={
        b && (
          <StatusBadge variant={BOOKING_STATUS[b.status].variant}>
            {BOOKING_STATUS[b.status].label}
          </StatusBadge>
        )
      }
      footer={footer}
    >
      {body()}
    </Drawer>
  );
}
