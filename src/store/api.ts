import { createApi } from '@reduxjs/toolkit/query/react';
import { axiosBaseQuery } from '@/lib/api/base-query';

/**
 * Root RTK Query API. Features add endpoints with `api.injectEndpoints` in their own
 * `features/<name>/<name>.api.ts`, so the store never imports feature code.
 */
export const api = createApi({
  reducerPath: 'api',
  baseQuery: axiosBaseQuery,
  tagTypes: [],
  endpoints: () => ({}),
});
