import type { QueryClient } from '@tanstack/react-query';
import {
  api,
  setForbiddenHandler,
  setUnauthorizedHandler,
  ApiRequestError,
} from '@/shared/api/client';
import { tokenStorage } from '@/shared/lib/token-storage';
import { refreshTokens } from './auth.api';
import { meQueryKey } from './auth.queries';

declare module 'axios' {
  interface AxiosRequestConfig {
    /** Set on a request replayed after a refresh, so it is never refreshed twice. */
    authRetried?: boolean;
  }
}

export type AuthInterceptorOptions = {
  /** Refresh failed or was impossible: show the session-expired page / go to login. */
  onSessionExpired?: (error: ApiRequestError) => void;
  /** A request got 403 `FORBIDDEN` (e.g. admin role revoked). `me` is already being refetched. */
  onForbidden?: (error: ApiRequestError) => void;
};

/**
 * Guest auth endpoints answer 401 for their own reasons (`INVALID_CREDENTIALS`, `INVALID_TOKEN`):
 * never refresh for them. `/auth/logout` and `/auth/resend-verification` need a member token,
 * so they are NOT listed and still refresh like any other request.
 */
const GUEST_AUTH_ENDPOINTS = [
  '/auth/login',
  '/auth/register',
  '/auth/google',
  '/auth/refresh',
  '/auth/verify-email',
  '/auth/forgot-password',
  '/auth/reset-password',
];
const isAuthEndpoint = (url = '') => GUEST_AUTH_ENDPOINTS.includes(url.split('?')[0]);

/** One refresh at a time: requests that fail together all wait for the same promise. */
let refreshing: Promise<string> | null = null;

async function rotateRefreshToken() {
  const refreshToken = tokenStorage.getRefresh();
  if (!refreshToken) throw new Error('No refresh token');

  try {
    const tokens = await refreshTokens(refreshToken);
    if (tokenStorage.getRefresh() !== refreshToken) throw new Error('Session changed');
    tokenStorage.setTokens(tokens);
    return tokens.accessToken;
  } catch (error) {
    if (
      error instanceof ApiRequestError &&
      (error.status === 401 || error.code === 'ACCOUNT_SUSPENDED') &&
      tokenStorage.getRefresh() === refreshToken
    ) {
      tokenStorage.clear();
    }
    throw error;
  }
}

function refreshAccessToken() {
  // Tabs share one rotating credential. Read it after acquiring the lock.
  refreshing ??= (
    navigator.locks
      ? navigator.locks.request('skillloop.auth.refresh', rotateRefreshToken)
      : rotateRefreshToken()
  ).finally(() => {
    refreshing = null;
  });
  return refreshing;
}

/** Restore a reload's session before the router checks access to protected routes. */
export async function restoreAuthSession() {
  try {
    tokenStorage.removeLegacyAccess();
    if (!tokenStorage.get() && tokenStorage.getRefresh()) await refreshAccessToken();
  } catch {
    // Mount as a guest if storage is unavailable or the session cannot be restored.
  }
}

/**
 * Wires the auth feature into the shared API client: on 401, refresh the token once
 * (`POST /auth/refresh`, rotation) and replay the request; on 403 `FORBIDDEN`, refetch `me`.
 * Call once at app start. Returns a function that removes the handlers.
 */
export function registerAuthInterceptors(
  queryClient: QueryClient,
  { onSessionExpired, onForbidden }: AuthInterceptorOptions = {},
) {
  setUnauthorizedHandler((error, request) => {
    // Reject as is: returning nothing would make the client clear the tokens, and a signed-in
    // member who opens a used verify link must stay signed in.
    if (isAuthEndpoint(request.url)) return Promise.reject(error);
    // A wrong current password (`POST /me/change-password`) is not an expired session.
    if (error.code === 'INVALID_CREDENTIALS') return Promise.reject(error);

    const expire = () => {
      tokenStorage.clear();
      queryClient.removeQueries({ queryKey: meQueryKey });
      // Logging out of a dead session is not "session expired": the caller is leaving anyway.
      if (request.url !== '/auth/logout') onSessionExpired?.(error);
    };
    if (request.authRetried || !tokenStorage.getRefresh()) {
      expire();
      return;
    }

    return refreshAccessToken().then(
      (accessToken) => {
        request.authRetried = true;
        request.headers.Authorization = `Bearer ${accessToken}`;
        if (request.url === '/auth/logout')
          request.data = { refreshToken: tokenStorage.getRefresh() };
        return api.request(request);
      },
      () => {
        expire();
        throw error;
      },
    );
  });

  setForbiddenHandler((error) => {
    void queryClient.invalidateQueries({ queryKey: meQueryKey });
    onForbidden?.(error);
  });

  return () => {
    setUnauthorizedHandler(undefined);
    setForbiddenHandler(undefined);
  };
}
