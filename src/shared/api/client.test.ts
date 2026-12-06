import { AxiosError } from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { tokenStorage } from '@/shared/lib/token-storage';
import { errorBody, fakeAdapter, type FakeReply } from '@/test/fakeAdapter';
import {
  api,
  ApiRequestError,
  setForbiddenHandler,
  setUnauthorizedHandler,
  toApiError,
} from './client';

describe('toApiError', () => {
  it('returns an ApiRequestError as is', () => {
    const error = new ApiRequestError({ message: 'x', code: 'X', status: 400 });
    expect(toApiError(error)).toBe(error);
  });

  it('turns a request without a response into an Arabic NETWORK_ERROR', () => {
    const error = toApiError(new AxiosError('Network Error', 'ERR_NETWORK'));
    expect(error).toMatchObject({ code: 'NETWORK_ERROR', status: 0 });
    expect(error.message).toContain('تعذّر الاتصال بالخادم');
  });

  it('reads the code, message and field errors from the API error body', () => {
    const body = errorBody('VALIDATION_ERROR', 'بيانات غير صالحة', [
      { field: 'email', message: 'البريد مستخدم' },
    ]);
    const axiosError = new AxiosError('Request failed', 'ERR_BAD_RESPONSE', undefined, null, {
      data: body,
      status: 422,
      statusText: '',
      headers: {},
      config: { headers: {} } as never,
    });

    const error = toApiError(axiosError);
    expect(error).toMatchObject({
      code: 'VALIDATION_ERROR',
      message: 'بيانات غير صالحة',
      status: 422,
    });
    expect(error.fieldErrors).toEqual({ email: 'البريد مستخدم' });
  });

  it('keeps the status of a response whose body is not the API error shape', () => {
    const axiosError = new AxiosError('Bad Gateway', 'ERR_BAD_RESPONSE', undefined, null, {
      data: '<html>502</html>',
      status: 502,
      statusText: '',
      headers: {},
      config: { headers: {} } as never,
    });
    expect(toApiError(axiosError)).toMatchObject({ code: 'UNKNOWN_ERROR', status: 502 });
  });

  it('wraps anything else (a bug) as UNKNOWN_ERROR', () => {
    expect(toApiError(new TypeError('boom'))).toMatchObject({
      code: 'UNKNOWN_ERROR',
      message: 'boom',
      status: 0,
    });
  });
});

describe('api interceptors', () => {
  const originalAdapter = api.defaults.adapter;
  const answer = (reply: FakeReply | ((url?: string) => FakeReply)) => {
    const fake = fakeAdapter((config) => (typeof reply === 'function' ? reply(config.url) : reply));
    api.defaults.adapter = fake.adapter;
    return fake.calls;
  };

  beforeEach(() => tokenStorage.setTokens({ accessToken: 'access-1', refreshToken: 'refresh-1' }));
  afterEach(() => {
    api.defaults.adapter = originalAdapter;
    setUnauthorizedHandler(undefined);
    setForbiddenHandler(undefined);
    tokenStorage.clear();
  });

  it('sends the access token and the UI language', async () => {
    const calls = answer({ status: 200, data: {} });
    await api.get('/me');
    expect(calls[0]?.headers.Authorization).toBe('Bearer access-1');
    expect(calls[0]?.headers['Accept-Language']).toBe('ar');
  });

  it('rejects with an ApiRequestError', async () => {
    answer({ status: 409, data: errorBody('CONFLICT', 'محجوز') });
    await expect(api.get('/x')).rejects.toMatchObject({
      name: 'ApiRequestError',
      code: 'CONFLICT',
      status: 409,
    });
  });

  it('rejects a network failure as NETWORK_ERROR and keeps the tokens', async () => {
    answer('network-error');
    await expect(api.get('/x')).rejects.toMatchObject({ code: 'NETWORK_ERROR', status: 0 });
    expect(tokenStorage.get()).toBe('access-1');
  });

  it('on 401 with no handler, clears the tokens', async () => {
    answer({ status: 401, data: errorBody('UNAUTHORIZED') });
    await expect(api.get('/me')).rejects.toMatchObject({ status: 401 });
    expect(tokenStorage.get()).toBeNull();
    expect(tokenStorage.getRefresh()).toBeNull();
  });

  it('on 401, uses the response the handler returns (refresh and retry)', async () => {
    answer((url) =>
      url === '/retried' ? { status: 200, data: { ok: true } } : { status: 401, data: {} },
    );
    setUnauthorizedHandler((_error, request) => api.request({ ...request, url: '/retried' }));

    await expect(api.get('/me')).resolves.toMatchObject({ data: { ok: true } });
    expect(tokenStorage.get()).toBe('access-1');
  });

  it('calls the forbidden handler only for 403 FORBIDDEN', async () => {
    const onForbidden = vi.fn();
    setForbiddenHandler(onForbidden);

    answer({ status: 403, data: errorBody('EMAIL_NOT_VERIFIED') });
    await expect(api.get('/x')).rejects.toBeInstanceOf(ApiRequestError);
    expect(onForbidden).not.toHaveBeenCalled();

    answer({ status: 403, data: errorBody('FORBIDDEN') });
    await expect(api.get('/x')).rejects.toBeInstanceOf(ApiRequestError);
    expect(onForbidden).toHaveBeenCalledWith(expect.objectContaining({ code: 'FORBIDDEN' }));
  });
});
