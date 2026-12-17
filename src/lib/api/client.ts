import axios from 'axios';
import { env } from '@/config/env';

/**
 * The single HTTP client. Same-origin by default (`/api/v1`, proxied by next.config.ts), with
 * cookies included for the refresh-cookie flow. Authentication (Bearer header, token refresh,
 * retry) is added by interceptors in Phase 6.
 */
export const apiClient = axios.create({
  baseURL: env.NEXT_PUBLIC_API_BASE_URL,
  withCredentials: true,
  timeout: 20_000,
  headers: { Accept: 'application/json' },
});
