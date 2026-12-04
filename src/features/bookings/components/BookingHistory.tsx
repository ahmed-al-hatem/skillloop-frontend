import { cn } from '@/shared/lib/cn';
import { formatDateTime } from '@/shared/lib/format';
import { DRAWER_ICONS, eventIcon } from '../lib/drawerIcons';
import { eventLabel } from '../lib/bookingEvents';
import type { BookingDetails } from '../schemas/booking.schema';
import { DuoIcon } from './DuoIcon';

export type BookingHistoryProps = {
  booking: Pick<BookingDetails, 'events' | 'serviceType'>;
};

/** «ما حدث حتى الآن»: the booking events, oldest first; the latest gets the lime dot. */
export function BookingHistory({ booking }: BookingHistoryProps) {
  const { events } = booking;
  return (
    <ol className="flex flex-col">
      {events.map((e, i) => {
        const last = i === events.length - 1;
        return (
          <li key={e.id} className="flex gap-3">
            <span className="flex flex-col items-center">
              <span
                aria-hidden="true"
                className={cn(
                  'grid size-8 shrink-0 place-items-center rounded-full',
                  last
                    ? 'bg-brand-lime text-secondary-foreground'
                    : 'bg-primary text-primary-foreground',
                )}
              >
                <DuoIcon icon={DRAWER_ICONS[eventIcon(e.action)]} className="size-4" />
              </span>
              {!last && <span aria-hidden="true" className="my-1 w-0.5 flex-1 bg-primary/20" />}
            </span>
            <span className={cn('flex flex-col gap-0.5 pt-1', !last && 'pb-4')}>
              <strong className="text-[13.5px] font-bold">
                {eventLabel(e.action, booking.serviceType)}
              </strong>
              <span className="text-xs text-muted-foreground">{formatDateTime(e.createdAt)}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
