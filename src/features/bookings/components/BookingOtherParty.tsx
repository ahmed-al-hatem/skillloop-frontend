import { Avatar } from '@/shared/components/ui/Avatar';
import { VerifiedBadge } from '@/shared/components/ui/VerifiedBadge';
import type { BookingDetails } from '../schemas/booking.schema';
import { BookingIcon } from './BookingIcon';

export type BookingOtherPartyProps = {
  booking: BookingDetails;
};

/**
 * The other side of the booking. Phone and WhatsApp come only while the booking is open
 * (BOOK-09); the API sends null otherwise, so nothing is shown.
 */
export function BookingOtherParty({ booking }: BookingOtherPartyProps) {
  const { otherParty } = booking;
  const firstName = otherParty.fullName.split(' ')[0];

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-[20px] bg-surface p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)]">
      <Avatar
        name={otherParty.fullName}
        src={otherParty.photoUrl}
        size="md"
        decorative
        className="size-12 bg-brand-lime text-lg text-secondary-foreground"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-xs text-muted-foreground">
          {booking.myRole === 'PROVIDER' ? 'العميل' : 'مقدّم الخدمة'}
        </span>
        <b className="flex items-center gap-1 font-extrabold">
          {otherParty.fullName}
          {otherParty.hasVerifiedBadge && <VerifiedBadge />}
        </b>
        {otherParty.phone ? (
          <bdi dir="ltr" className="self-start font-latin text-sm text-muted-foreground">
            {otherParty.phone}
          </bdi>
        ) : (
          booking.status === 'PENDING' && (
            <span className="text-xs text-muted-foreground">يظهر الرقم بعد قبول الطلب</span>
          )
        )}
      </div>
      {otherParty.whatsappUrl && (
        <a
          href={otherParty.whatsappUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-success-muted px-3.5 text-sm font-bold text-success transition-colors hover:brightness-95 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <BookingIcon name="whatsapp" className="size-4" />
          واتساب {firstName}
        </a>
      )}
    </div>
  );
}
