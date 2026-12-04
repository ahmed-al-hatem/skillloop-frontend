import type { StatusBadgeVariant } from '@/shared/components/ui/StatusBadge';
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

/** Badge text and colour per stage, worded for my side. */
export function disputeStageBadge(
  stage: DisputeStage,
  myRole: BookingRole,
): { label: string; variant: StatusBadgeVariant } {
  if (stage === 'RESOLVED') return { label: 'تم الحل', variant: 'success' };
  if (stage === 'UNDER_REVIEW') return { label: 'قيد مراجعة المنصة', variant: 'info' };
  return {
    label: myRole === 'PROVIDER' ? 'بانتظار ردّك' : 'بانتظار رد مقدّم الخدمة',
    variant: 'warning',
  };
}
