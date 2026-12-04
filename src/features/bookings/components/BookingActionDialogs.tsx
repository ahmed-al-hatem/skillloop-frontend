import { useRunBookingAction } from '../hooks/useRunBookingAction';
import { confirmCopy, type ActionTarget, type StatusAction } from '../lib/bookingActions';
import { BookingChangesDialog } from './BookingChangesDialog';
import { BookingConfirmDialog } from './BookingConfirmDialog';
import { BookingDialogSummary } from './BookingDialogSummary';
import { BookingDialogTransfer } from './BookingDialogTransfer';
import { BookingDisputeDialog } from './BookingDisputeDialog';
import { BookingReviewDialog } from './BookingReviewDialog';
import { BookingScheduleDialog } from './BookingScheduleDialog';

export type BookingActionTarget = { booking: ActionTarget; action: StatusAction };

export type BookingActionDialogsProps = {
  target: BookingActionTarget | null;
  onClose: () => void;
};

const PATHS = {
  ACCEPT: 'accept',
  DECLINE: 'decline',
  CANCEL: 'cancel',
  DELIVER: 'deliver',
  CONFIRM: 'confirm',
} as const;

/** The dialog for the action the member picked: a confirmation or a small form. */
export function BookingActionDialogs({ target, onClose }: BookingActionDialogsProps) {
  const { run, isPending } = useRunBookingAction();
  if (!target) return null;
  const { booking, action } = target;
  if (action === 'SET_SCHEDULE')
    return <BookingScheduleDialog booking={booking} onClose={onClose} />;
  if (action === 'REQUEST_CHANGES')
    return <BookingChangesDialog booking={booking} onClose={onClose} />;

  if (action === 'REVIEW') return <BookingReviewDialog booking={booking} onClose={onClose} />;
  if (action === 'DISPUTE') return <BookingDisputeDialog booking={booking} onClose={onClose} />;

  const copy = confirmCopy(action, booking);
  return (
    <BookingConfirmDialog
      onOpenChange={(open) => !open && onClose()}
      icon={copy.icon}
      title={copy.title}
      lead={copy.lead}
      summary={
        copy.visual === 'transfer' ? (
          <BookingDialogTransfer booking={booking} />
        ) : (
          <BookingDialogSummary booking={booking} />
        )
      }
      facts={copy.facts}
      footnote={copy.footnote}
      confirmLabel={copy.confirmLabel}
      risk={copy.risk}
      isPending={isPending}
      onConfirm={async () => {
        const succeeded = await run(booking.id, { action: PATHS[action] }, copy.done);
        if (!succeeded) throw new Error('Booking action failed');
      }}
    />
  );
}
