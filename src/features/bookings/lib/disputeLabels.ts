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

/** The admin's decision, worded for each side. */
export const DISPUTE_DECISION_LABEL: Record<
  DisputeDecision,
  { receiver: string; provider: string }
> = {
  REFUND_RECEIVER: {
    receiver: 'أُعيدت النقاط كاملة إليك',
    provider: 'أُعيدت النقاط كاملة إلى العميل',
  },
  PAY_PROVIDER: {
    receiver: 'حُوّلت النقاط إلى مقدّم الخدمة',
    provider: 'حُوّلت النقاط كاملة إليك',
  },
  SPLIT: { receiver: 'قُسمت النقاط بين الطرفين', provider: 'قُسمت النقاط بين الطرفين' },
};
