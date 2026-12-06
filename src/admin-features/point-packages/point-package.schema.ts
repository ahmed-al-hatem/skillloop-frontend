import { z } from 'zod';
import { PointPackageSchema } from '@/features/wallet';

export const AdminPointPackageSchema = PointPackageSchema.extend({
  id: z.uuid(),
  isActive: z.boolean(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});
export type AdminPointPackage = z.infer<typeof AdminPointPackageSchema>;

export const PointPackageFormSchema = z.object({
  code: z.string().trim().min(2, 'أدخل حرفين على الأقل').max(30, 'الحد الأقصى 30 حرفاً'),
  nameAr: z.string().trim().min(2, 'أدخل حرفين على الأقل').max(40, 'الحد الأقصى 40 حرفاً'),
  nameEn: z.string().trim().min(2, 'أدخل حرفين على الأقل').max(40, 'الحد الأقصى 40 حرفاً'),
  points: z.number({ error: 'أدخل عدداً صحيحاً موجباً' }).int().min(1, 'أدخل نقطة واحدة على الأقل'),
  priceCents: z
    .number({ error: 'أدخل مبلغاً صحيحاً موجباً' })
    .int()
    .min(1, 'أدخل وحدة نقدية واحدة على الأقل'),
  currency: z
    .string()
    .trim()
    .regex(/^[A-Z]{3}$/, 'أدخل رمز عملة من ثلاثة أحرف كبيرة'),
  sortOrder: z.number({ error: 'أدخل عدداً صحيحاً' }).int('أدخل عدداً صحيحاً'),
  isActive: z.boolean(),
});
export type PointPackageFormValues = z.infer<typeof PointPackageFormSchema>;

export const PointPackageUpdateSchema = PointPackageFormSchema.partial();
export const PointPackageCreateSchema = PointPackageFormSchema.partial({
  isActive: true,
  sortOrder: true,
});
export type PointPackageUpdate = z.infer<typeof PointPackageUpdateSchema>;
