import { cn } from '@/shared/lib/cn';
import { BOOKING_STATUS } from '../lib/bookingLabels';
import { STATUS_ICONS } from '../lib/statusIcons';
import type { BookingStatus } from '../schemas/booking.schema';
import { DuoIcon } from './DuoIcon';

export type BookingStatusChipProps = {
  status: BookingStatus;
  className?: string;
};

/** Status pill of the bookings list: one light-purple style, the icon tells statuses apart. */
export function BookingStatusChip({ status, className }: BookingStatusChipProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full bg-accent py-1 ps-2.5 pe-3 text-xs font-bold whitespace-nowrap text-primary',
        className,
      )}
    >
      <DuoIcon icon={STATUS_ICONS[status]} />
      {BOOKING_STATUS[status].label}
    </span>
  );
}
