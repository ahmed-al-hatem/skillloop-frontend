import type { DisputeDecision, DisputeReason } from '../schemas/review-dispute.schema';

/** Reasons in the order the receiver picks them. */
export const DISPUTE_REASONS: { value: DisputeReason; label: string }[] = [
  { value: 'PROVIDER_NO_SHOW', label: 'لم يحضر مقدّم الخدمة' },
  { value: 'NOT_DELIVERED', label: 'لم يُسلَّم العمل' },
  { value: 'POOR_QUALITY', label: 'الجودة أقل من المتوقع' },
  { value: 'NOT_AS_DESCRIBED', label: 'لا يطابق وصف الخدمة' },
  { value: 'OTHER', label: 'سبب آخر' },
];

export const DISPUTE_REASON_LABEL = Object.fromEntries(
  DISPUTE_REASONS.map((r) => [r.value, r.label]),
) as Record<DisputeReason, string>;

/** The admin's decision as a title on the decision card (same words for both sides). */
export const DISPUTE_DECISION_TITLE: Record<DisputeDecision, string> = {
  REFUND_RECEIVER: 'استرداد كامل للعميل',
  PAY_PROVIDER: 'تحويل النقاط لمقدّم الخدمة',
  SPLIT: 'تقسيم النقاط بين الطرفين',
};
