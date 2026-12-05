import { z } from 'zod';
import { PHONE_PATTERN } from '@/features/auth';
import { BIO_MAX, CITY_MAX, FULL_NAME_MAX, FULL_NAME_MIN } from './account.schema';

/**
 * The «تعديل المعلومات» form. Same rules as `UpdateMeRequest`, kept as plain strings for the
 * inputs (empty city / bio are sent as `null`). The phone is required once the member has one or
 * signs in with a password; only a Google member without a phone may leave it empty (design).
 */
export const editProfileFormSchema = (requirePhone: boolean) =>
  z.object({
    fullName: z
      .string()
      .trim()
      .min(1, 'الاسم مطلوب')
      .min(FULL_NAME_MIN, `الاسم ${FULL_NAME_MIN} أحرف على الأقل`)
      .max(FULL_NAME_MAX, `الاسم ${FULL_NAME_MAX} حرف كحد أقصى`),
    city: z.string().trim().max(CITY_MAX, `المحافظة ${CITY_MAX} حرفاً كحد أقصى`),
    bio: z.string().trim().max(BIO_MAX, `النبذة ${BIO_MAX} حرف كحد أقصى`),
    phone: requirePhone
      ? z.string().min(1, 'رقم الهاتف مطلوب').regex(PHONE_PATTERN, 'أدخل الرقم بصيغة دولية صحيحة')
      : z.union([z.literal(''), z.string().regex(PHONE_PATTERN, 'أدخل الرقم بصيغة دولية صحيحة')]),
  });
export type EditProfileValues = z.infer<ReturnType<typeof editProfileFormSchema>>;
