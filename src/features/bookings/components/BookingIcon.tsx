import { cn } from '@/shared/lib/cn';
import { BOOKING_ICON_PATHS, type BookingIconName } from '../lib/bookingIcons';

export type BookingIconProps = {
  name: BookingIconName;
  className?: string;
  /** Thicker for small check / arrow marks. */
  strokeWidth?: number;
};

/** Decorative line icon (`aria-hidden`). Directional arrows flip in LTR. */
export function BookingIcon({ name, className, strokeWidth = 1.8 }: BookingIconProps) {
  const directional = name === 'arrowBack' || name === 'arrowNext';
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn('size-5 shrink-0', directional && 'ltr:rotate-180', className)}
    >
      <path d={BOOKING_ICON_PATHS[name]} />
    </svg>
  );
}
