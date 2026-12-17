import type { BaseQueryFn } from '@reduxjs/toolkit/query';
import type { AxiosRequestConfig } from 'axios';
import { apiClient } from './client';
import { type ApiError, normalizeApiError } from './errors';

export interface AxiosQueryArgs {
  url: string;
  method?: AxiosRequestConfig['method'];
  data?: unknown;
  params?: AxiosRequestConfig['params'];
}

/** RTK Query ↔ axios adapter: returns the raw response body, or a normalized ApiError. */
export const axiosBaseQuery: BaseQueryFn<AxiosQueryArgs, unknown, ApiError> = async (
  { url, method = 'GET', data, params },
  { signal },
) => {
  try {
    const response = await apiClient.request({ url, method, data, params, signal });
    return { data: response.data as unknown };
  } catch (error) {
    return { error: normalizeApiError(error) };
  }
};

/** `transformResponse` for the success envelope: `{ success, data }` → `data`. */
export const unwrapData = <T>(response: { data: T }): T => response.data;
