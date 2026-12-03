import { Link } from 'react-router';
import { Card } from '@/shared/components/ui/Card';
import { PointsAmount } from '@/shared/components/ui/PointsAmount';
import { ROUTES } from '@/shared/constants/routes';
import { formatDate } from '@/shared/lib/format';
import { SERVICE_TYPE_LABEL } from '../lib/bookingLabels';
import type { BookingDetails } from '../schemas/booking.schema';
import { BookingFact } from './BookingFact';
import { BookingOtherParty } from './BookingOtherParty';

export type DisputeSummaryProps = { booking: BookingDetails };

/** Side column: the other member (WhatsApp while open), the booking facts and a way back. */
export function DisputeSummary({ booking }: DisputeSummaryProps) {
  const open = booking.status === 'DISPUTED';
  return (
    <Card className="flex flex-col gap-4 p-4 sm:p-5">
      <h2 className="font-bold">الحجز</h2>
      <BookingOtherParty booking={booking} />
      <dl className="grid grid-cols-2 gap-2.5">
        <BookingFact label={open ? 'النقاط المحجوزة' : 'السعر'}>
          <PointsAmount value={booking.pricePoints} />
        </BookingFact>
        <BookingFact label="النوع">{SERVICE_TYPE_LABEL[booking.serviceType]}</BookingFact>
        <BookingFact label="تاريخ الطلب">{formatDate(booking.createdAt)}</BookingFact>
        {booking.deliveredAt && (
          <BookingFact label="التسليم">{formatDate(booking.deliveredAt)}</BookingFact>
        )}
      </dl>
      {open && (
        <p className="rounded-lg bg-accent px-3 py-2.5 text-sm/7 text-accent-foreground">
          النقاط محجوزة لدى المنصة حتى يصدر القرار، ولا تنتقل لأي طرف قبل ذلك.
        </p>
      )}
      <Link
        to={ROUTES.profileTab('bookings')}
        className="inline-flex h-10 items-center justify-center rounded-md border border-input bg-background px-4 text-sm font-medium hover:bg-accent"
      >
        كل حجوزاتي
      </Link>
    </Card>
  );
}
