import { AxiosError, type AxiosAdapter, type InternalAxiosRequestConfig } from 'axios';

export type FakeReply = { status: number; data?: unknown } | 'network-error';

/**
 * An axios adapter that answers from `reply` instead of the network. Install it on
 * `api.defaults.adapter` to test the interceptors without a server.
 */
export function fakeAdapter(reply: (config: InternalAxiosRequestConfig) => FakeReply) {
  const calls: InternalAxiosRequestConfig[] = [];
  const adapter: AxiosAdapter = async (config) => {
    calls.push(config);
    const result = reply(config);
    if (result === 'network-error') throw new AxiosError('Network Error', 'ERR_NETWORK', config);
    const response = {
      data: result.data,
      status: result.status,
      statusText: '',
      headers: {},
      config,
    };
    if (result.status >= 400) {
      throw new AxiosError('Request failed', 'ERR_BAD_RESPONSE', config, null, response);
    }
    return response;
  };
  return { adapter, calls };
}

/** The API's error body (`{ error: { code, message, details? } }`). */
export const errorBody = (
  code: string,
  message = code,
  details?: { field: string; message: string }[],
) => ({ error: { code, message, details } });
