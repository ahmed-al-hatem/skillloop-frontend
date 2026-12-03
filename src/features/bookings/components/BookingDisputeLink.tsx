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
        'inline-flex h-10 items-center justify-center rounded-md px-4 font-medium transition-colors',
        'focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
        respond
          ? 'bg-primary text-primary-foreground hover:bg-primary/90'
          : 'border border-input bg-background hover:bg-accent hover:text-accent-foreground',
      )}
    >
      {respond ? 'الرد على النزاع' : 'عرض النزاع'}
    </Link>
  );
}
