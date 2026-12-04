import { Avatar } from '@/shared/components/ui/Avatar';
import { PointsAmount } from '@/shared/components/ui/PointsAmount';
import type { ActionTarget } from '../lib/bookingActions';
import { BookingIcon } from './BookingIcon';

export type BookingDialogTransferProps = {
  booking: ActionTarget;
};

/** Where the held points go on confirm: «محجوزة لديك» → the provider. */
export function BookingDialogTransfer({ booking }: BookingDialogTransferProps) {
  const who = booking.otherParty.fullName;
  return (
    <div className="flex items-center gap-3 rounded-[18px] border border-primary/10 bg-placeholder px-4 py-3.5">
      <div className="flex shrink-0 flex-col items-center gap-1 text-xs text-muted-foreground">
        <span className="rounded-full bg-secondary/25 px-2.5 py-1 text-[15px] font-extrabold text-foreground">
          <PointsAmount value={booking.pricePoints} />
        </span>
        محجوزة لديك
      </div>
      <div
        aria-hidden="true"
        className="relative h-0.5 flex-1 bg-[repeating-linear-gradient(to_left,var(--color-primary)_0_6px,transparent_6px_11px)] opacity-50"
      >
        <BookingIcon
          name="arrowNext"
          strokeWidth={2.4}
          className="absolute -end-1 -top-[7px] size-4 text-primary"
        />
      </div>
      <div className="flex min-w-0 shrink-0 flex-col items-center gap-1 text-xs text-muted-foreground">
        <Avatar name={who} src={booking.otherParty.photoUrl} size="md" decorative />
        <span className="max-w-24 truncate">{who}</span>
      </div>
    </div>
  );
}
