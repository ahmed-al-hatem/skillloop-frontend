import { z } from 'zod';
import { NewPasswordSchema, PHONE_PATTERN } from '@/features/auth';

/* Request bodies copied from openapi.yaml (components/schemas). */

/** `Language` (same enum as `Me.language`). */
const LanguageSchema = z.enum(['ar', 'en']);
export const FULL_NAME_MIN = 3;
export const FULL_NAME_MAX = 100;
export const BIO_MAX = 500;
export const CITY_MAX = 60;

/** `PhotoUploadForm`: JPG / PNG / WEBP, max 5 MB (`PROF-02`). Cropped to a square before upload. */
export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const PHOTO_MAX_BYTES = 5 * 1024 * 1024;

/** `UpdateMeRequest` body of `PATCH /me`: only the fields to change. Empty bio / city = null. */
export const UpdateMeRequestSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(FULL_NAME_MIN, `الاسم ${FULL_NAME_MIN} أحرف على الأقل`)
      .max(FULL_NAME_MAX, `الاسم ${FULL_NAME_MAX} حرف كحد أقصى`),
    phone: z.string().regex(PHONE_PATTERN, 'رقم الهاتف غير صحيح'),
    bio: z
      .string()
      .trim()
      .max(BIO_MAX, `النبذة ${BIO_MAX} حرف كحد أقصى`)
      .transform((v) => v || null)
      .nullable(),
    city: z
      .string()
      .trim()
      .max(CITY_MAX, `المحافظة ${CITY_MAX} حرفاً كحد أقصى`)
      .transform((v) => v || null)
      .nullable(),
    language: LanguageSchema,
  })
  .partial();
export type UpdateMeRequest = z.input<typeof UpdateMeRequestSchema>;

/** `ChangePasswordRequest` body of `POST /me/change-password`. */
export const ChangePasswordRequestSchema = z
  .object({
    currentPassword: z.string().min(1, 'أدخل كلمة المرور الحالية'),
    newPassword: NewPasswordSchema,
    newPasswordConfirmation: z.string().min(1, 'أعد كتابة كلمة المرور الجديدة'),
  })
  .refine((body) => body.newPassword === body.newPasswordConfirmation, {
    message: 'كلمتا المرور غير متطابقتين',
    path: ['newPasswordConfirmation'],
  });
export type ChangePasswordRequest = z.infer<typeof ChangePasswordRequestSchema>;
