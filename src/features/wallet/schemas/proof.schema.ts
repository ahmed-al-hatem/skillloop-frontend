import { z } from 'zod';
import { PROOF_RULES } from '../lib/payments';

/** Letters, digits and dashes, 6–32 characters. PROPOSED: replace with Sham Cash's real format. */
export const TRANSACTION_ID_PATTERN = /^[A-Za-z0-9-]{6,32}$/;

/** First problem of a receipt file, or `null` when it can be sent. Mirrors what the backend checks. */
export function receiptProblem(file: File): string | null {
  if (!(PROOF_RULES.types as readonly string[]).includes(file.type))
    return `الصيغة غير مدعومة. ارفع صورة بصيغة ${PROOF_RULES.typesLabel}.`;
  if (file.size > PROOF_RULES.maxBytes)
    return `حجم الصورة أكبر من ${PROOF_RULES.maxMb} MB. اختر صورة أصغر.`;
  return null;
}

/**
 * The proof form of a manual Sham Cash payment (PROPOSED): both the transaction number and the
 * receipt image are required, so an admin can match the number and see the transfer.
 */
export const PaymentProofFormSchema = z.object({
  transactionId: z
    .string()
    .trim()
    .min(1, 'أدخل رقم العملية')
    .regex(TRANSACTION_ID_PATTERN, 'رقم العملية غير صحيح. استخدم أحرفاً وأرقاماً فقط (6 إلى 32).'),
  receipt: z
    .instanceof(File, { message: 'ارفع صورة إشعار التحويل' })
    .refine((file) => receiptProblem(file) === null, {
      message: 'الصورة غير صالحة',
    }),
});
export type PaymentProofForm = z.infer<typeof PaymentProofFormSchema>;
