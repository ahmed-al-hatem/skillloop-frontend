import { StatusBadge } from '@/shared/components/ui/StatusBadge';
import type { LabelIconName } from '@/shared/lib/labelIcons';
import { DISPUTE_REASON_LABEL } from '../lib/disputeLabels';
import type { DisputeReason } from '../schemas/review-dispute.schema';

const REASON_ICON: Record<DisputeReason, LabelIconName> = {
  PROVIDER_NO_SHOW: 'noShow',
  NOT_DELIVERED: 'notDelivered',
  POOR_QUALITY: 'quality',
  NOT_AS_DESCRIBED: 'mismatch',
  OTHER: 'other',
};

export type DisputeReasonTagProps = { reason: DisputeReason };

/** The dispute reason as an «info» label (a fixed fact, not a warning), labelled for screen readers. */
export function DisputeReasonTag({ reason }: DisputeReasonTagProps) {
  return (
    <StatusBadge variant="info" icon={REASON_ICON[reason]}>
      <span className="sr-only">السبب: </span>
      {DISPUTE_REASON_LABEL[reason]}
    </StatusBadge>
  );
}
