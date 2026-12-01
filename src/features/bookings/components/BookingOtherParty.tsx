import { Avatar } from '@/shared/components/ui/Avatar';
import { VerifiedBadge } from '@/shared/components/ui/VerifiedBadge';
import type { BookingDetails } from '../schemas/booking.schema';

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
    <div className="flex flex-wrap items-center gap-3 rounded-xl bg-muted/60 p-3">
      <Avatar name={otherParty.fullName} src={otherParty.photoUrl} decorative />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-xs text-muted-foreground">
          {booking.myRole === 'PROVIDER' ? 'العميل' : 'مقدّم الخدمة'}
        </span>
        <b className="flex items-center gap-1">
          {otherParty.fullName}
          {otherParty.hasVerifiedBadge && <VerifiedBadge />}
        </b>
        {otherParty.phone && (
          <bdi dir="ltr" className="self-start font-latin text-sm text-muted-foreground">
            {otherParty.phone}
          </bdi>
        )}
      </div>
      {otherParty.whatsappUrl && (
        <a
          href={otherParty.whatsappUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-10 items-center rounded-lg border border-input bg-background px-3 text-sm font-semibold hover:bg-accent"
        >
          واتساب {firstName}
        </a>
      )}
    </div>
  );
}
