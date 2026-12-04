import type { ReactNode } from 'react';
import { ErrorState } from '@/shared/components/ErrorState';
import { Skeleton } from '@/shared/components/ui/Skeleton';
import { formatDate, formatPoints } from '@/shared/lib/format';
import { useBooking } from '../api/bookings.queries';
import { isStatusAction } from '../lib/bookingActions';
import { bookingCallout } from '../lib/bookingCallout';
import { SERVICE_TYPE_LABEL, bookingWhen } from '../lib/bookingLabels';
import type { BookingDetails } from '../schemas/booking.schema';
import { BookingCallout } from './BookingCallout';
import { BookingCategoryTile } from './BookingCategoryTile';
import { BookingDetailSection } from './BookingDetailSection';
import { BookingDisputeCard } from './BookingDisputeCard';
import { BookingDisputeLink } from './BookingDisputeLink';
import { BookingDrawerFact } from './BookingDrawerFact';
import { BookingDrawerShell } from './BookingDrawerShell';
import { BookingHistory } from './BookingHistory';
import { BookingOtherParty } from './BookingOtherParty';
import { BookingProgress } from './BookingProgress';
import { BookingStatusChip } from './BookingStatusChip';

/** Statuses on the happy path, where the 4 steps say where the booking stands. */
const STEPPED: BookingDetails['status'][] = ['PENDING', 'ACCEPTED', 'DELIVERED', 'COMPLETED'];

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

/**
 * Booking details (design «نوافذ تفاصيل الحجز»): the service with its status and steps, what
 * happens next, the other side, the facts, the notes and the history; actions in the footer.
 */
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
          <Skeleton className="h-20 w-full rounded-[20px]" />
          <Skeleton className="h-36 w-full rounded-[20px]" />
          <Skeleton className="h-24 w-full rounded-[20px]" />
        </div>
      );
    if (query.isError || !b)
      return <ErrorState error={query.error} onRetry={() => void query.refetch()} />;
    const when = bookingWhen(b);
    const callout = bookingCallout(b);
    const session = b.serviceType === 'SESSION';
    return (
      <>
        {callout && <BookingCallout callout={callout} />}
        {b.disputeId && <BookingDisputeCard booking={{ ...b, disputeId: b.disputeId }} />}
        <BookingOtherParty booking={b} />
        <BookingDetailSection title="تفاصيل الحجز">
          <dl className="grid grid-cols-2 gap-2">
            <BookingDrawerFact label="النوع" icon={session ? 'session' : 'product'}>
              {SERVICE_TYPE_LABEL[b.serviceType]}
            </BookingDrawerFact>
            <BookingDrawerFact label="السعر" icon="points" tone="lime">
              {/* Where a payout's coins fly from (`BookingPayoutHost`). */}
              <span data-booking-points={b.id}>
                <bdi dir="ltr" className="font-latin tabular-nums">
                  {formatPoints(b.pricePoints)}
                </bdi>{' '}
                نقطة
              </span>
            </BookingDrawerFact>
            <BookingDrawerFact
              label={when.label}
              icon={when.label === 'موعد التسليم' ? 'clock' : 'calendar'}
            >
              {when.value}
            </BookingDrawerFact>
            {/* A pending booking's main date already is the request date. */}
            {when.label !== 'تاريخ الطلب' && (
              <BookingDrawerFact label="تاريخ الطلب" icon="calendar">
                {formatDate(b.createdAt)}
              </BookingDrawerFact>
            )}
          </dl>
        </BookingDetailSection>
        <BookingDetailSection title={provider ? 'ملاحظة العميل' : 'ملاحظتك عند الحجز'} quote>
          <p className="text-sm/7 text-soft-foreground bidi-plaintext">{b.note}</p>
        </BookingDetailSection>
        {b.lastChangeRequestNote && (
          <BookingDetailSection title="آخر طلب تعديل">
            <p className="rounded-2xl border-s-3 border-primary bg-accent p-3 text-sm/7 bidi-plaintext">
              {b.lastChangeRequestNote}
            </p>
          </BookingDetailSection>
        )}
        {(b.declineReason || b.cancelReason) && (
          <BookingDetailSection title={b.declineReason ? 'سبب الرفض' : 'سبب الإلغاء'}>
            <p className="text-sm/7 text-soft-foreground">
              {b.cancelReason === 'EXPIRED'
                ? 'لم يرد مقدّم الخدمة خلال 48 ساعة.'
                : (b.declineReason ?? b.cancelReason)}
            </p>
          </BookingDetailSection>
        )}
        <BookingDetailSection title="ما حدث حتى الآن">
          <BookingHistory booking={b} />
        </BookingDetailSection>
      </>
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
      <p className="text-center text-sm text-muted-foreground">
        {NO_ACTIONS[b.status] ?? 'لا إجراءات متاحة الآن.'}
      </p>
    ));

  return (
    <BookingDrawerShell
      open={Boolean(bookingId)}
      onOpenChange={(open) => !open && onClose()}
      title={b?.serviceTitle ?? 'تفاصيل الحجز'}
      icon={b && <BookingCategoryTile serviceId={b.serviceId} size="sm" />}
      meta={
        b && (
          <div className="flex flex-wrap items-center gap-2">
            <BookingStatusChip status={b.status} />
            <span className="text-xs font-semibold text-muted-foreground">
              {SERVICE_TYPE_LABEL[b.serviceType]}
            </span>
          </div>
        )
      }
      steps={b && STEPPED.includes(b.status) && <BookingProgress status={b.status} />}
      footer={footer}
    >
      {body()}
    </BookingDrawerShell>
  );
}
