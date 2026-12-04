import { Avatar } from '@/shared/components/ui/Avatar';
import { Card } from '@/shared/components/ui/Card';
import { PointsAmount } from '@/shared/components/ui/PointsAmount';
import { VerifiedBadge } from '@/shared/components/ui/VerifiedBadge';
import { formatDate } from '@/shared/lib/format';
import { SERVICE_TYPE_LABEL, bookingWhen } from '../lib/bookingLabels';
import type { BookingDetails } from '../schemas/booking.schema';
import { BookingFact } from './BookingFact';
import { BookingIcon } from './BookingIcon';

export type DisputeSummaryProps = { booking: BookingDetails };

/** Side column: the points at stake, then a short booking summary with the other member. */
export function DisputeSummary({ booking }: DisputeSummaryProps) {
  const open = booking.status === 'DISPUTED';
  const { otherParty } = booking;
  const when = bookingWhen(booking);

  return (
    <div className="flex flex-col gap-4">
      <Card className="flex items-center gap-3 p-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-primary">
          <BookingIcon name="lock" />
        </span>
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-semibold text-muted-foreground">
            {open ? 'نقاط محجوزة' : 'قيمة الحجز'}
          </span>
          <PointsAmount value={booking.pricePoints} size="md" className="text-xl font-bold" />
          <span className="text-xs text-muted-foreground">
            {open ? 'تُوزَّع حسب قرار فريق المنصة' : 'وُزّعت حسب قرار فريق المنصة'}
          </span>
        </div>
      </Card>

      <Card className="flex flex-col gap-4 p-4">
        <h2 className="font-bold">ملخص الحجز</h2>
        <div className="flex items-center gap-3">
          <Avatar name={otherParty.fullName} src={otherParty.photoUrl} decorative />
          <div className="flex min-w-0 flex-col">
            <b className="flex items-center gap-1 truncate">
              {otherParty.fullName}
              {otherParty.hasVerifiedBadge && <VerifiedBadge />}
            </b>
            <span className="text-xs text-muted-foreground">
              {booking.myRole === 'PROVIDER' ? 'العميل' : 'مقدّم الخدمة'}
            </span>
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-2.5">
          <BookingFact label="النوع">{SERVICE_TYPE_LABEL[booking.serviceType]}</BookingFact>
          <BookingFact label="تاريخ الطلب">{formatDate(booking.createdAt)}</BookingFact>
          <BookingFact label={when.label}>{when.value}</BookingFact>
          {booking.deliveredAt && (
            <BookingFact label={booking.serviceType === 'SESSION' ? 'أُنجزت' : 'سُلّم في'}>
              {formatDate(booking.deliveredAt)}
            </BookingFact>
          )}
        </dl>
      </Card>
    </div>
  );
}
