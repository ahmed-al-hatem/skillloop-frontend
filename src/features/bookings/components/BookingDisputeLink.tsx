import { Link } from 'react-router';
import { ROUTES } from '@/shared/constants/routes';
import { cn } from '@/shared/lib/cn';
import type { BookingDetails } from '../schemas/booking.schema';

export type BookingDisputeLinkProps = { booking: BookingDetails };

/**
 * Link from a booking to its dispute page. The provider who still owes a reply gets the primary
 * «الرد على النزاع», which opens the page with the reply dialog; everyone else gets «عرض النزاع».
 */
export function BookingDisputeLink({ booking }: BookingDisputeLinkProps) {
  if (!booking.disputeId) return null;
  const respond = booking.allowedActions.includes('RESPOND_TO_DISPUTE');
  return (
    <Link
      to={respond ? ROUTES.disputeRespond(booking.disputeId) : ROUTES.dispute(booking.disputeId)}
      className={cn(
        'inline-flex h-12 min-w-0 flex-1 basis-full items-center justify-center rounded-[14px] px-4 text-[15px] font-extrabold transition-colors',
        'focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
        respond
          ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/35 hover:bg-primary/90'
          : 'bg-accent text-primary hover:bg-accent/80',
      )}
    >
      {respond ? 'الرد على النزاع' : 'عرض صفحة النزاع'}
    </Link>
  );
}
