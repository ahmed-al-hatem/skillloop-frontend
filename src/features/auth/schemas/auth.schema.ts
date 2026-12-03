import { z } from 'zod';

/* Schemas copied from openapi.yaml (components/schemas). */

export const LanguageSchema = z.enum(['ar', 'en']);
export type Language = z.infer<typeof LanguageSchema>;

export const RoleSchema = z.enum(['USER', 'ADMIN']);
export type Role = z.infer<typeof RoleSchema>;

/** `Me`: the logged-in member's own full profile (`GET /me`). */
export const MeSchema = z.object({
  id: z.uuid(),
  fullName: z.string(),
  email: z.email(),
  phone: z.string().nullable(),
  photoUrl: z.url().nullable(),
  bio: z.string().max(500).nullable(),
  city: z.string().max(60).nullable(),
  language: LanguageSchema,
  role: RoleSchema,
  emailVerified: z.boolean(),
  needsPhone: z.boolean(),
  hasPassword: z.boolean(),
  /** Verified badge approved by an admin (SRS 5.8). Not the same as `emailVerified`. */
  hasVerifiedBadge: z.boolean(),
  pointsAvailable: z.number().int().min(0),
  pointsHeld: z.number().int().min(0),
  ratingAvg: z.number(),
  ratingCount: z.number().int(),
  completedBookingsCount: z.number().int(),
  memberSince: z.iso.datetime(),
});
export type Me = z.infer<typeof MeSchema>;

/* Field rules shared by the request schemas below (openapi.yaml `RegisterRequest`). */
export const FULL_NAME_MIN = 3;
export const FULL_NAME_MAX = 100;
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 64;
/** E.164: `+` then 8–15 digits, no leading 0 (`+962791234567`). */
export const PHONE_PATTERN = /^\+[1-9]\d{7,14}$/;

const email = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, 'أدخل بريدك الإلكتروني')
  .pipe(z.email('البريد الإلكتروني غير صحيح').max(255, 'البريد الإلكتروني طويل جداً'));

const phone = z.string().regex(PHONE_PATTERN, 'رقم الهاتف غير صحيح');

/** 8–64 characters with at least one letter and one number. */
export const NewPasswordSchema = z
  .string()
  .min(PASSWORD_MIN, `كلمة المرور ${PASSWORD_MIN} أحرف على الأقل`)
  .max(PASSWORD_MAX, `كلمة المرور ${PASSWORD_MAX} حرفاً كحد أقصى`)
  .regex(/[A-Za-z]/, 'كلمة المرور تحتاج حرفاً لاتينياً واحداً على الأقل')
  .regex(/\d/, 'كلمة المرور تحتاج رقماً واحداً على الأقل');

const PASSWORDS_DIFFER = 'كلمتا المرور غير متطابقتين';

/** `LoginRequest` body of `POST /auth/login`. */
export const LoginRequestSchema = z.object({
  email,
  password: z.string().min(1, 'أدخل كلمة المرور'),
});
export type LoginRequest = z.infer<typeof LoginRequestSchema>;

/** `RegisterRequest` body of `POST /auth/register`. */
export const RegisterRequestSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(FULL_NAME_MIN, `الاسم ${FULL_NAME_MIN} أحرف على الأقل`)
      .max(FULL_NAME_MAX, `الاسم ${FULL_NAME_MAX} حرف كحد أقصى`),
    email,
    phone,
    password: NewPasswordSchema,
    passwordConfirmation: z.string().min(1, 'أعد كتابة كلمة المرور'),
  })
  .refine((body) => body.password === body.passwordConfirmation, {
    message: PASSWORDS_DIFFER,
    path: ['passwordConfirmation'],
  });
export type RegisterRequest = z.infer<typeof RegisterRequestSchema>;

/** `GoogleLoginRequest` body of `POST /auth/google`: the ID token from the Google button. */
export const GoogleLoginRequestSchema = z.object({ idToken: z.string().min(1) });
export type GoogleLoginRequest = z.infer<typeof GoogleLoginRequestSchema>;

/** `VerifyEmailRequest` body of `POST /auth/verify-email`: the token from the email link. */
export const VerifyEmailRequestSchema = z.object({ token: z.string().min(1) });
export type VerifyEmailRequest = z.infer<typeof VerifyEmailRequestSchema>;

/** `ForgotPasswordRequest` body of `POST /auth/forgot-password`. */
export const ForgotPasswordRequestSchema = z.object({ email });
export type ForgotPasswordRequest = z.infer<typeof ForgotPasswordRequestSchema>;

/** `ResetPasswordRequest` body of `POST /auth/reset-password`. `token` comes from the email link. */
export const ResetPasswordRequestSchema = z
  .object({
    token: z.string().min(1),
    password: NewPasswordSchema,
    passwordConfirmation: z.string().min(1, 'أعد كتابة كلمة المرور'),
  })
  .refine((body) => body.password === body.passwordConfirmation, {
    message: PASSWORDS_DIFFER,
    path: ['passwordConfirmation'],
  });
export type ResetPasswordRequest = z.infer<typeof ResetPasswordRequestSchema>;

/** `UpdateMeRequest` limited to `phone`: the "Add your phone" page (`PATCH /me`, `AUTH-07`). */
export const AddPhoneRequestSchema = z.object({ phone });
export type AddPhoneRequest = z.infer<typeof AddPhoneRequestSchema>;

/** `AuthTokens`: access token (15 min) + refresh token (30 days, rotates on every refresh). */
export const AuthTokensSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
  accessTokenExpiresIn: z.number().int(),
});
export type AuthTokens = z.infer<typeof AuthTokensSchema>;

/** `AuthResponse` of `POST /auth/login`. */
export const AuthResponseSchema = z.object({
  user: MeSchema,
  tokens: AuthTokensSchema,
  needsPhone: z.boolean(),
});
export type AuthResponse = z.infer<typeof AuthResponseSchema>;

/** `VerifyEmailResponse` of `POST /auth/verify-email`. */
export const VerifyEmailResponseSchema = z.object({
  user: MeSchema,
  welcomePointsGranted: z.number().int().positive().nullable(),
});
export type VerifyEmailResponse = z.infer<typeof VerifyEmailResponseSchema>;
