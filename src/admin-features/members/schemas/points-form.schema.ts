import { z } from 'zod';
import { PointsAdjustmentRequestSchema } from './member-forms.schema';

/** Above this size (either sign) the admin must tick an explicit acknowledgement (design). */
export const LARGE_ADJUSTMENT = 500;

/** The points dialog form: the contract body plus the large-amount acknowledgement (UI only). */
export const PointsFormSchema = PointsAdjustmentRequestSchema.extend({
  acknowledged: z.boolean(),
}).refine((v) => Math.abs(v.amount) <= LARGE_ADJUSTMENT || v.acknowledged, {
  path: ['acknowledged'],
  message: 'أكّد أنك راجعت المبلغ الكبير',
});
export type PointsFormInput = z.input<typeof PointsFormSchema>;
export type PointsFormValues = z.output<typeof PointsFormSchema>;
