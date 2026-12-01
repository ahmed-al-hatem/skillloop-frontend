import { z } from 'zod';

/** `ScheduleRequest`: the agreed session time, in the future (local `datetime-local` value). */
export const ScheduleFormSchema = z.object({
  scheduledAt: z
    .string()
    .min(1, 'حدّد التاريخ والوقت')
    .refine((v) => Date.parse(v) > Date.now(), 'اختر موعداً في المستقبل'),
});
export type ScheduleForm = z.infer<typeof ScheduleFormSchema>;

/** `RequestChangesRequest`: what to change, 10–1000 characters. */
export const RequestChangesFormSchema = z.object({
  note: z.string().trim().min(10, 'اكتب 10 أحرف على الأقل').max(1000, 'الحد 1000 حرف'),
});
export type RequestChangesForm = z.infer<typeof RequestChangesFormSchema>;
