import { api } from '@/shared/api/client';
import {
  AuthResponseSchema,
  AuthTokensSchema,
  MeSchema,
  VerifyEmailResponseSchema,
  type AddPhoneRequest,
  type ForgotPasswordRequest,
  type GoogleLoginRequest,
  type LoginRequest,
  type RegisterRequest,
  type ResetPasswordRequest,
  type VerifyEmailRequest,
} from '../schemas/auth.schema';

/** `POST /auth/login` */
export async function login(body: LoginRequest) {
  const res = await api.post('/auth/login', body);
  return AuthResponseSchema.parse(res.data);
}

/** `POST /auth/register` (201): creates the account, sends the verification email, logs in. */
export async function register(body: RegisterRequest) {
  const res = await api.post('/auth/register', body);
  return AuthResponseSchema.parse(res.data);
}

/** `POST /auth/google`: log in or register with a Google ID token. Check `needsPhone`. */
export async function loginWithGoogle(body: GoogleLoginRequest) {
  const res = await api.post('/auth/google', body);
  return AuthResponseSchema.parse(res.data);
}

/** `POST /auth/refresh`: returns a NEW refresh token; the one sent is cancelled. */
export async function refreshTokens(refreshToken: string) {
  const res = await api.post('/auth/refresh', { refreshToken }, { timeout: 10_000 });
  return AuthTokensSchema.parse(res.data);
}

/** `POST /auth/logout`: cancels this device's refresh token (204). */
export async function logout(refreshToken: string) {
  await api.post('/auth/logout', { refreshToken });
}

/**
 * `POST /auth/verify-email`: no login needed (the link may be opened on another device).
 * Returns the verified member and the welcome points granted by this request, if any.
 */
export async function verifyEmail(body: VerifyEmailRequest) {
  const res = await api.post('/auth/verify-email', body);
  return VerifyEmailResponseSchema.parse(res.data);
}

/** `POST /auth/resend-verification` (204). 409 `ALREADY_EXISTS` when already verified. */
export async function resendVerification() {
  await api.post('/auth/resend-verification');
}

/** `POST /auth/forgot-password` (204): same answer whether the email exists or not. */
export async function forgotPassword(body: ForgotPasswordRequest) {
  await api.post('/auth/forgot-password', body);
}

/** `POST /auth/reset-password` (204): also cancels every session of the member. */
export async function resetPassword(body: ResetPasswordRequest) {
  await api.post('/auth/reset-password', body);
}

/** `GET /me` */
export async function getMe() {
  const res = await api.get('/me');
  return MeSchema.parse(res.data);
}

/** `PATCH /me` with only `phone`: adding it the first time may grant the welcome points. */
export async function addPhone(body: AddPhoneRequest) {
  const res = await api.patch('/me', body);
  return MeSchema.parse(res.data);
}
