import { Button } from '@/shared/components/ui/Button';
import { cn } from '@/shared/lib/cn';
import { actionButton, isStatusAction, type StatusAction } from '../lib/bookingActions';
import type { BookingDetails } from '../schemas/booking.schema';

export type BookingActionButtonsProps = {
  booking: BookingDetails;
  onAction: (action: StatusAction) => void;
};

/** One button per `allowedActions` entry the member can do now (SRS 9.10). */
export function BookingActionButtons({ booking, onAction }: BookingActionButtonsProps) {
  return booking.allowedActions.filter(isStatusAction).map((action) => {
    const button = actionButton(action, booking);
    return (
      <Button
        key={action}
        variant={button.variant}
        onClick={() => onAction(action)}
        className={cn(button.danger && 'border-danger/40 text-danger hover:text-danger')}
      >
        {button.label}
      </Button>
    );
  });
}
