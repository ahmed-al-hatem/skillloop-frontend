import { PointsAmount } from '@/shared/components/ui/PointsAmount';
import type { ActionTarget } from '../lib/bookingActions';
import { BookingCategoryTile } from './BookingCategoryTile';

export type BookingDialogSummaryProps = {
  booking: ActionTarget;
  /** `full`: the service card with the price. `compact`: one line naming the service and the other side. */
  variant?: 'full' | 'compact';
};

/** Which booking a dialog is about: the service's category icon, title and price. */
export function BookingDialogSummary({ booking, variant = 'full' }: BookingDialogSummaryProps) {
  const kind = booking.serviceType === 'SESSION' ? 'جلسة' : 'منتج رقمي';
  const who = booking.otherParty.fullName;

  if (variant === 'compact')
    return (
      <div className="flex items-center gap-2.5 rounded-[14px] border border-primary/10 bg-placeholder px-3 py-2">
        <BookingCategoryTile serviceId={booking.serviceId} size="xs" />
        <strong className="min-w-0 flex-1 truncate text-[13.5px] font-bold">
          {booking.serviceTitle}
        </strong>
        <span className="shrink-0 text-xs text-muted-foreground">مع {who}</span>
      </div>
    );

  return (
    <div className="flex items-center gap-3 rounded-[18px] border border-primary/10 bg-placeholder px-3.5 py-3">
      <BookingCategoryTile serviceId={booking.serviceId} size="sm" />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <strong className="truncate text-[14.5px] font-bold">{booking.serviceTitle}</strong>
        <span className="truncate text-[12.5px] text-muted-foreground">
          {kind} · مع {who}
        </span>
      </div>
      <span className="shrink-0 rounded-full bg-secondary/25 px-2.5 py-1 text-[15px] font-extrabold">
        <PointsAmount value={booking.pricePoints} />
      </span>
    </div>
  );
}
