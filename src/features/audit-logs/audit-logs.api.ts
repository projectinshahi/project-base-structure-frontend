import type { ApiPaginated, ListQuery, Schema } from '@/lib/api/types';
import { api } from '@/store/api';

export type AuditLog = Schema<'AuditLog'>;

/** Audit trail (/audit-logs, needs `audit:read`). Read-only. */
export const auditLogsApi = api.injectEndpoints({
  endpoints: (build) => ({
    listAuditLogs: build.query<ApiPaginated<AuditLog>, ListQuery>({
      query: (params) => ({ url: '/audit-logs', params }),
      providesTags: [{ type: 'AuditLog', id: 'LIST' }],
    }),
  }),
});

export const { useListAuditLogsQuery } = auditLogsApi;
