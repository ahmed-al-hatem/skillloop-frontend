import { DISPUTE_REASON_LABEL } from '../lib/disputeLabels';
import type { DisputeReason } from '../schemas/review-dispute.schema';
import { BookingIcon } from './BookingIcon';

export type DisputeReasonTagProps = { reason: DisputeReason };

/** The dispute reason as a small chip, labelled for screen readers. */
export function DisputeReasonTag({ reason }: DisputeReasonTagProps) {
  return (
    <span className="inline-flex h-7 items-center gap-1.5 rounded-md bg-danger-muted px-2.5 text-xs font-semibold text-danger">
      <BookingIcon name="alert" className="size-3.5" strokeWidth={2} />
      <span className="sr-only">السبب: </span>
      {DISPUTE_REASON_LABEL[reason]}
    </span>
  );
}
