import type { StatusBadgeVariant } from '@/shared/components/ui/StatusBadge';
import type { LabelIconName } from '@/shared/lib/labelIcons';
import type { BookingRole } from '@/features/reviews';
import type { Dispute } from '../schemas/review-dispute.schema';

/**
 * Where a dispute stands, from the contract fields only: no reply yet, both sides in (the
 * platform reviews), or decided. A dispute can be decided without a reply.
 */
export type DisputeStage = 'AWAITING_REPLY' | 'UNDER_REVIEW' | 'RESOLVED';

export function disputeStage(dispute: Dispute): DisputeStage {
  if (dispute.status === 'RESOLVED') return 'RESOLVED';
  return dispute.providerResponse === null ? 'AWAITING_REPLY' : 'UNDER_REVIEW';
}

/** Label text and icon per stage, worded for my side. «بانتظار ردّك» is lime: it waits for me. */
export function disputeStageBadge(
  stage: DisputeStage,
  myRole: BookingRole,
): { label: string; icon: LabelIconName; variant: StatusBadgeVariant } {
  if (stage === 'RESOLVED') return { label: 'تم الحل', icon: 'resolved', variant: 'status' };
  if (stage === 'UNDER_REVIEW')
    return { label: 'قيد مراجعة المنصة', icon: 'review', variant: 'status' };
  return {
    label: myRole === 'PROVIDER' ? 'بانتظار ردّك' : 'بانتظار رد مقدّم الخدمة',
    icon: 'pending',
    variant: myRole === 'PROVIDER' ? 'action' : 'status',
  };
}
