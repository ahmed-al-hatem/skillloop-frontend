import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { tokenStorage } from '@/shared/lib/token-storage';
import type {
  AddPhoneRequest,
  AuthResponse,
  ForgotPasswordRequest,
  GoogleLoginRequest,
  LoginRequest,
  Me,
  RegisterRequest,
  ResetPasswordRequest,
} from '../schemas/auth.schema';
import {
  addPhone,
  forgotPassword,
  getMe,
  login,
  loginWithGoogle,
  logout,
  register,
  resendVerification,
  resetPassword,
  verifyEmail,
} from './auth.api';

export const meQueryKey = ['me'] as const;

/** How often the check-email page asks whether the link was opened (here or on another device). */
const VERIFICATION_POLL_MS = 4000;

/** Stores the tokens and seeds the `me` cache with the returned user (login, register, Google). */
function startSession(queryClient: QueryClient, { user, tokens }: AuthResponse) {
  tokenStorage.setTokens(tokens);
  queryClient.setQueryData(meQueryKey, user);
}

/** Drops the tokens and every cached query (logout, or all sessions cancelled by a reset). */
function endSession(queryClient: QueryClient) {
  tokenStorage.clear();
  queryClient.clear();
}

/** The logged-in member (`GET /me`). Stays idle with no data when there is no stored token. */
export function useCurrentUser() {
  return useQuery({
    queryKey: meQueryKey,
    queryFn: getMe,
    enabled: Boolean(tokenStorage.get()),
  });
}

/**
 * Polls `GET /me` while the member waits for the email link. A key of its own, so a failed poll
 * never turns the shared `me` query into an error and swaps the page for an error screen.
 */
export function useEmailVerificationPoll(userId: string | undefined) {
  return useQuery({
    queryKey: ['email-verification', userId],
    queryFn: getMe,
    enabled: Boolean(userId),
    staleTime: 0,
    gcTime: 0,
    retry: false,
    refetchInterval: VERIFICATION_POLL_MS,
    refetchOnWindowFocus: 'always',
  });
}

/** Logs in, stores the tokens and seeds the `me` cache with the returned user. */
export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: LoginRequest) => login(body),
    onSuccess: (data) => startSession(queryClient, data),
  });
}

/** Creates the account and starts the session with the verification status from the API. */
export function useRegister() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: RegisterRequest) => register(body),
    onSuccess: (data) => startSession(queryClient, data),
  });
}

/** Google sign-in. When the result has `needsPhone`, send the member to the "Add your phone" page. */
export function useGoogleLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: GoogleLoginRequest) => loginWithGoogle(body),
    onSuccess: (data) => startSession(queryClient, data),
  });
}

/**
 * Verifies the email from the link token. Updates the `me` cache only when the verified
 * account is the one logged in here (the link can be opened signed out or on another account).
 */
export function useVerifyEmail() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (token: string) => verifyEmail({ token }),
    onSuccess: ({ user }) => {
      const current = queryClient.getQueryData<Me>(meQueryKey);
      if (current?.id === user.id) queryClient.setQueryData(meQueryKey, user);
    },
  });
}

/** Sends a new verification link (max once a minute, 5 a day: 429 `RATE_LIMITED`). */
export function useResendVerification() {
  return useMutation({ mutationFn: resendVerification });
}

/** Sends a reset link. Always succeeds the same way, so never reveal whether the email exists. */
export function useForgotPassword() {
  return useMutation({ mutationFn: (body: ForgotPasswordRequest) => forgotPassword(body) });
}

/** Sets the new password. The backend cancels every session, so this device logs out too. */
export function useResetPassword() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: ResetPasswordRequest) => resetPassword(body),
    onSuccess: () => endSession(queryClient),
  });
}

/** Adds the phone (Google members). The returned `me` may include the welcome points. */
export function useAddPhone() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: AddPhoneRequest) => addPhone(body),
    onSuccess: (user) => queryClient.setQueryData(meQueryKey, user),
  });
}

/** Cancels the refresh token on the server (best effort), then clears tokens and all cached data. */
export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const refreshToken = tokenStorage.getRefresh();
      if (refreshToken) await logout(refreshToken).catch(() => undefined);
    },
    onSettled: () => endSession(queryClient),
  });
}
