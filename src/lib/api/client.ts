import axios, { type AxiosError, isAxiosError } from 'axios';
import { env } from '@/config/env';
import { endSession, getAccessToken, refreshSession, reloadSessionUser } from '@/lib/auth/session';

declare module 'axios' {
  interface AxiosRequestConfig {
    /** Internal: set on the one retry after a token refresh, so a request never loops. */
    _retried?: boolean;
  }
}

/**
 * The single HTTP client. Same-origin by default (`/api/v1`, proxied by next.config.ts), with
 * cookies included for the refresh-cookie flow.
 *
 * - Request: adds `Authorization: Bearer <access token>` while signed in.
 * - 401 on a request that carried a token: refreshes the session once (shared by all concurrent
 *   401s), then retries the request once. Refresh rejected → the session ends ("expired").
 *   Any other refresh failure (offline, outage, rate limit) → the request fails and the session
 *   is kept, so a network blip never signs anyone out.
 * - 403 ACCOUNT_DISABLED or EMAIL_NOT_VERIFIED ends the session; any other 403 reloads the user's permissions so the UI
 *   catches up with the server (which always has the final say).
 */
export const apiClient = axios.create({
  baseURL: env.NEXT_PUBLIC_API_BASE_URL,
  withCredentials: true,
  timeout: 20_000,
  headers: { Accept: 'application/json' },
});

const bearer = (token: string) => `Bearer ${token}`;

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token && !config.headers.has('Authorization')) {
    config.headers.set('Authorization', bearer(token));
  }
  return config;
});

apiClient.interceptors.response.use(undefined, async (error: unknown) => {
  if (!isAxiosError(error) || !error.config || !error.response) throw error;
  const { config, response } = error as AxiosError<{ error?: { code?: string } }> & {
    config: NonNullable<AxiosError['config']>;
    response: NonNullable<AxiosError['response']>;
  };
  const code = response.data?.error?.code;
  const sent = config.headers.get('Authorization');

  if (response.status === 401 && typeof sent === 'string' && !config._retried) {
    config._retried = true;
    const current = getAccessToken();
    if (!current) throw error; // signed out while this request was in flight
    // Another request already refreshed while this one was in flight: just retry.
    if (sent !== bearer(current)) {
      config.headers.set('Authorization', bearer(current));
      return apiClient.request(config);
    }
    const outcome = await refreshSession();
    const token = getAccessToken();
    if (outcome.ok || (outcome.reason === 'superseded' && token)) {
      if (token) config.headers.set('Authorization', bearer(token));
      return apiClient.request(config);
    }
    if (outcome.reason === 'unavailable') throw outcome.error;
    if (token) endSession('expired'); // once, for all requests that shared the refresh
    throw error;
  }

  if (response.status === 403 && sent) {
    if (code === 'ACCOUNT_DISABLED') endSession('disabled');
    else if (code === 'EMAIL_NOT_VERIFIED') endSession('unverified');
    else if (code === 'FORBIDDEN') void reloadSessionUser();
  }
  throw error;
});
