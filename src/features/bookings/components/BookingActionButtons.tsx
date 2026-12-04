import { Button } from '@/shared/components/ui/Button';
import { cn } from '@/shared/lib/cn';
import { actionButton, isStatusAction, type StatusAction } from '../lib/bookingActions';
import type { BookingDetails } from '../schemas/booking.schema';

export type BookingActionButtonsProps = {
  booking: BookingDetails;
  onAction: (action: StatusAction) => void;
};

/**
 * One button per `allowedActions` entry the member can do now (SRS 9.10). Design «نوافذ تفاصيل
 * الحجز»: the main step purple (a full row when there are 3+ buttons), secondary steps soft
 * purple, risky ones white with red text.
 */
export function BookingActionButtons({ booking, onAction }: BookingActionButtonsProps) {
  const actions = booking.allowedActions.filter(isStatusAction);
  const many = actions.length + (booking.disputeId ? 1 : 0) >= 3;
  return actions.map((action) => {
    const button = actionButton(action, booking);
    const primary = button.variant === 'primary';
    return (
      <Button
        key={action}
        variant={primary ? 'primary' : 'outline'}
        onClick={() => onAction(action)}
        className={cn(
          'h-12 min-w-0 flex-1 rounded-[14px] px-4 text-[15px] font-bold',
          primary && 'font-extrabold shadow-lg shadow-primary/35',
          primary && many && 'basis-full',
          !primary &&
            (button.danger
              ? 'border-danger/25 bg-surface text-danger hover:bg-danger-muted hover:text-danger'
              : 'border-transparent bg-accent text-primary hover:bg-accent/80 hover:text-primary'),
        )}
      >
        {button.label}
      </Button>
    );
  });
}
