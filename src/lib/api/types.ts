import type { components } from './schema';

/**
 * Response envelope shared with the backend (docs/API.md there). Resource types come from the
 * generated OpenAPI schema: `Schema<'User'>`, `Schema<'Role'>`, …
 */
export type Schema<Name extends keyof components['schemas']> = components['schemas'][Name];

export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface PaginationMeta {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface ApiPaginated<T> {
  success: true;
  data: T[];
  meta: PaginationMeta;
}

export interface ApiErrorBody {
  success: false;
  error: { code: string; message: string; details?: { field?: string; message: string }[] };
  requestId?: string;
}

/** Standard list query (`?page=&pageSize=&q=&sort=-createdAt&<filter>=`). */
export interface ListQuery {
  page?: number;
  pageSize?: number;
  q?: string;
  /** Field name; prefix with "-" for descending. */
  sort?: string;
  [filter: string]: string | number | boolean | undefined;
}
