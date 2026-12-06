import { QueryClient } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '@/shared/api/client';
import { tokenStorage } from '@/shared/lib/token-storage';
import { errorBody, fakeAdapter, type FakeReply } from '@/test/fakeAdapter';
import { registerAuthInterceptors, restoreAuthSession } from './auth.interceptors';

const NEW_TOKENS = {
  accessToken: 'access-2',
  refreshToken: 'refresh-2',
  accessTokenExpiresIn: 900,
};

/** The API: `/auth/refresh` answers `refresh`; other URLs accept only the token `access-2`. */
function serve(refresh: FakeReply = { status: 200, data: NEW_TOKENS }) {
  const fake = fakeAdapter((config) => {
    if (config.url === '/auth/refresh') return refresh;
    if (config.url === '/auth/login')
      return { status: 401, data: errorBody('INVALID_CREDENTIALS') };
    return config.headers.Authorization === 'Bearer access-2'
      ? { status: 200, data: { url: config.url } }
      : { status: 401, data: errorBody('UNAUTHORIZED') };
  });
  api.defaults.adapter = fake.adapter;
  return fake.calls;
}

describe('registerAuthInterceptors', () => {
  const originalAdapter = api.defaults.adapter;
  const onSessionExpired = vi.fn();
  let unregister: () => void;

  beforeEach(() => {
    onSessionExpired.mockClear();
    tokenStorage.setTokens({ accessToken: 'access-1', refreshToken: 'refresh-1' });
    unregister = registerAuthInterceptors(new QueryClient(), { onSessionExpired });
  });
  afterEach(() => {
    unregister();
    api.defaults.adapter = originalAdapter;
    tokenStorage.clear();
  });

  it('restores a reloaded session once without persisting the access token', async () => {
    tokenStorage.clear();
    localStorage.setItem('skillloop.accessToken', 'legacy-access');
    localStorage.setItem('skillloop.refreshToken', 'refresh-1');
    const calls = serve();

    await Promise.all([restoreAuthSession(), restoreAuthSession()]);

    expect(calls.map((c) => c.url)).toEqual(['/auth/refresh']);
    expect(calls[0]?.headers.Authorization).toBeUndefined();
    expect(localStorage.getItem('skillloop.accessToken')).toBeNull();
    expect(tokenStorage.getRefresh()).toBe('refresh-2');
    expect(tokenStorage.get()).toBe('access-2');
  });

  it('drops an invalid saved session without a session-expired redirect on startup', async () => {
    tokenStorage.clear();
    localStorage.setItem('skillloop.refreshToken', 'refresh-1');
    serve({ status: 401, data: errorBody('INVALID_TOKEN') });

    await restoreAuthSession();

    expect(tokenStorage.getRefresh()).toBeNull();
    expect(tokenStorage.get()).toBeNull();
    expect(onSessionExpired).not.toHaveBeenCalled();
  });

  it('refreshes an expired token once, saves the rotated pair and replays the request', async () => {
    const calls = serve();

    await expect(api.get('/me')).resolves.toMatchObject({ data: { url: '/me' } });
    expect(calls.map((c) => c.url)).toEqual(['/me', '/auth/refresh', '/me']);
    expect(calls[1]?.data).toBe(JSON.stringify({ refreshToken: 'refresh-1' }));
    expect(tokenStorage.get()).toBe('access-2');
    expect(tokenStorage.getRefresh()).toBe('refresh-2');
    expect(onSessionExpired).not.toHaveBeenCalled();
  });

  it('shares one refresh between requests that fail together', async () => {
    const calls = serve();

    await Promise.all([api.get('/a'), api.get('/b'), api.get('/c')]);
    expect(calls.filter((c) => c.url === '/auth/refresh')).toHaveLength(1);
  });

  it('ends the session when the refresh fails', async () => {
    serve({ status: 401, data: errorBody('INVALID_TOKEN') });

    await expect(api.get('/me')).rejects.toMatchObject({ status: 401 });
    expect(tokenStorage.get()).toBeNull();
    expect(tokenStorage.getRefresh()).toBeNull();
    expect(onSessionExpired).toHaveBeenCalledOnce();
  });

  it('never refreshes for a wrong password on the login endpoint', async () => {
    const calls = serve();

    await expect(api.post('/auth/login', {})).rejects.toMatchObject({
      code: 'INVALID_CREDENTIALS',
    });
    expect(calls.map((c) => c.url)).toEqual(['/auth/login']);
    expect(tokenStorage.get()).toBe('access-1');
  });

  it('ends the session without calling the API when there is no refresh token', async () => {
    tokenStorage.clear();
    tokenStorage.set('access-1');
    const calls = serve();

    await expect(api.get('/me')).rejects.toMatchObject({ status: 401 });
    expect(calls.map((c) => c.url)).toEqual(['/me']);
    expect(onSessionExpired).toHaveBeenCalledOnce();
  });
});
