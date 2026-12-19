import { createApi } from '@reduxjs/toolkit/query/react';
import { axiosBaseQuery } from '@/lib/api/base-query';

/**
 * Root RTK Query API. Features add endpoints with `api.injectEndpoints` in their own
 * `features/<name>/<name>.api.ts`, so the store never imports feature code. Add a feature's
 * cache tags here. The whole cache is cleared when the session ends (SessionProvider).
 */
export const api = createApi({
  reducerPath: 'api',
  baseQuery: axiosBaseQuery,
  tagTypes: ['User', 'Role', 'Permission', 'Notification', 'AuditLog', 'Category'],
  endpoints: () => ({}),
});
