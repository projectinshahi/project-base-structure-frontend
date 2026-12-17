import { isAxiosError } from 'axios';
import type { ApiErrorBody } from './types';

/** Every failed request becomes this shape, whatever went wrong. */
export interface ApiError {
  /** HTTP status; 0 = no response (offline, CORS, timeout). */
  status: number;
  /** Backend error code (VALIDATION_ERROR, FORBIDDEN, …) or NETWORK_ERROR / UNKNOWN_ERROR. */
  code: string;
  message: string;
  /** Field → message, from VALIDATION_ERROR details (for form errors). */
  fieldErrors: Record<string, string>;
  requestId?: string;
}

const isErrorBody = (data: unknown): data is ApiErrorBody =>
  typeof data === 'object' &&
  data !== null &&
  (data as { success?: unknown }).success === false &&
  typeof (data as { error?: { message?: unknown } }).error?.message === 'string';

export function normalizeApiError(error: unknown): ApiError {
  if (isAxiosError(error)) {
    const status = error.response?.status ?? 0;
    const body: unknown = error.response?.data;
    if (isErrorBody(body)) {
      const fieldErrors: Record<string, string> = {};
      for (const d of body.error.details ?? []) {
        if (d.field && !(d.field in fieldErrors)) fieldErrors[d.field] = d.message;
      }
      return {
        status,
        code: body.error.code,
        message: body.error.message,
        fieldErrors,
        ...(body.requestId ? { requestId: body.requestId } : {}),
      };
    }
    if (status === 0) {
      return {
        status,
        code: 'NETWORK_ERROR',
        message: 'Can’t reach the server. Check your connection and try again.',
        fieldErrors: {},
      };
    }
    return {
      status,
      code: 'UNKNOWN_ERROR',
      message: `The server responded with an unexpected error (${status.toString()}).`,
      fieldErrors: {},
    };
  }
  return {
    status: 0,
    code: 'UNKNOWN_ERROR',
    message: error instanceof Error ? error.message : 'Something went wrong.',
    fieldErrors: {},
  };
}
