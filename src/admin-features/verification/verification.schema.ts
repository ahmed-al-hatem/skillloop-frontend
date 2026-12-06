import { z } from 'zod';
import { AdminPersonSchema, UserSummarySchema } from '@/admin-features/bookings';
import { VerificationRequestSchema, VerificationStatusSchema } from '@/features/profile';
import { listParamsShape } from '@/shared/hooks/useListParams';

export const AdminVerificationSchema = VerificationRequestSchema.extend({
  id: z.uuid(),
  user: AdminPersonSchema,
  reviewedBy: UserSummarySchema.nullable(),
  revokedBy: UserSummarySchema.nullable(),
});
export type AdminVerification = z.infer<typeof AdminVerificationSchema>;

export const VerificationParamsSchema = z.object({
  ...listParamsShape,
  status: VerificationStatusSchema.default('PENDING'),
});
export type VerificationParams = z.infer<typeof VerificationParamsSchema>;

export const ReasonRequestSchema = z.object({ reason: z.string().trim().min(10).max(500) });

export const verificationStatusLabel = {
  PENDING: 'بانتظار المراجعة',
  APPROVED: 'مقبول',
  REJECTED: 'مرفوض',
  REVOKED: 'الشارة ملغاة',
} as const;
