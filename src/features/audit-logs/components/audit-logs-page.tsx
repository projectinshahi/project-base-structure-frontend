'use client';

import { Eye, ScrollText } from 'lucide-react';
import { useState } from 'react';
import { DataTable, type DataTableColumn, useDataTableState } from '@/components/shared/data-table';
import { PageHeader } from '@/components/shared/page-header';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { formatDateTime, formatRelative } from '@/lib/format';
import { type AuditLog, useListAuditLogsQuery } from '../audit-logs.api';
import { AUDIT_ACTIONS, AUDIT_ENTITY_TYPES, auditActionLabel } from '../audit-actions';

const ANY = 'any';

const columns: DataTableColumn<AuditLog>[] = [
  {
    id: 'createdAt',
    header: 'When',
    sortable: true,
    hideable: false,
    cell: (log) => (
      <time
        dateTime={log.createdAt}
        title={formatDateTime(log.createdAt)}
        className="whitespace-nowrap"
      >
        {formatRelative(log.createdAt)}
      </time>
    ),
  },
  {
    id: 'action',
    header: 'Event',
    sortable: true,
    cell: (log) => (
      <div className="min-w-0">
        <p className="font-medium">{auditActionLabel(log.action)}</p>
        <code className="font-mono text-[0.6875rem] text-muted-foreground">{log.action}</code>
      </div>
    ),
  },
  {
    id: 'actor',
    header: 'By',
    cell: (log) =>
      log.actor ? (
        <div className="min-w-0">
          <p className="truncate">{log.actor.name}</p>
          <p className="truncate text-[0.8125rem] text-muted-foreground">{log.actor.email}</p>
        </div>
      ) : (
        <span className="text-muted-foreground">System</span>
      ),
  },
  {
    id: 'entity',
    header: 'Target',
    cell: (log) =>
      log.entityType ? (
        <span className="inline-flex items-center gap-2">
          <Badge variant="secondary">{log.entityType}</Badge>
          {log.entityId && (
            <code className="font-mono text-[0.6875rem] text-muted-foreground" title={log.entityId}>
              {log.entityId.slice(0, 8)}
            </code>
          )}
        </span>
      ) : (
        <span className="text-muted-foreground">—</span>
      ),
  },
  {
    id: 'ip',
    header: 'IP address',
    defaultHidden: true,
    cell: (log) => <span className="font-mono text-[0.8125rem]">{log.ip ?? '—'}</span>,
  },
];

/** Who did what, when: filters by event, target type and date, with full details per entry. */
export function AuditLogsPage() {
  const table = useDataTableState({ defaultSort: { id: 'createdAt', desc: true } });
  const { data, isLoading, isFetching, error, refetch } = useListAuditLogsQuery(table.query, {
    // Every change anywhere adds entries, so never show a cached page.
    refetchOnMountOrArgChange: true,
  });
  const [detail, setDetail] = useState<AuditLog>();
  const [detailOpen, setDetailOpen] = useState(false);
  const action = table.filters.action as string | undefined;
  const entityType = table.filters.entityType as string | undefined;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit log"
        description="A permanent record of sign-ins and administrative changes."
      />
      <DataTable
        caption="Audit log"
        columns={columns}
        data={data?.data ?? []}
        getRowId={(log) => log.id}
        rowLabel={(log) => auditActionLabel(log.action)}
        total={data?.meta.totalItems ?? 0}
        page={table.page}
        pageSize={table.pageSize}
        onPageChange={table.setPage}
        onPageSizeChange={table.setPageSize}
        sort={table.sort}
        onSortChange={table.setSort}
        search={{ value: table.search, onChange: table.setSearch, placeholder: 'Search events…' }}
        dateRange={{
          value: table.dateRange,
          onChange: table.setDateRange,
          placeholder: 'Any date',
        }}
        filters={
          <>
            <Select
              value={action ?? ANY}
              onValueChange={(v) => table.setFilter('action', v === ANY ? undefined : v)}
            >
              <SelectTrigger aria-label="Event" className="w-full sm:w-52">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ANY}>Any event</SelectItem>
                {Object.entries(AUDIT_ACTIONS).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={entityType ?? ANY}
              onValueChange={(v) => table.setFilter('entityType', v === ANY ? undefined : v)}
            >
              <SelectTrigger aria-label="Target type" className="w-full sm:w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ANY}>Any target</SelectItem>
                {AUDIT_ENTITY_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </>
        }
        hasActiveFilters={Boolean(table.search || table.dateRange || action || entityType)}
        onClearFilters={table.clearFilters}
        rowActions={() => [
          {
            label: 'View details',
            icon: Eye,
            onSelect: (log) => {
              setDetail(log);
              setDetailOpen(true);
            },
          },
        ]}
        isLoading={isLoading}
        isFetching={isFetching && !isLoading}
        error={error ?? null}
        onRetry={refetch}
        empty={{
          icon: ScrollText,
          title: 'No events match',
          description: 'Try a different filter or date range.',
        }}
      />

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{detail ? auditActionLabel(detail.action) : 'Event'}</DialogTitle>
            <DialogDescription>
              {detail ? formatDateTime(detail.createdAt) : null}
            </DialogDescription>
          </DialogHeader>
          {detail && (
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              <dt className="text-muted-foreground">Event</dt>
              <dd className="font-mono text-[0.8125rem] break-all">{detail.action}</dd>
              <dt className="text-muted-foreground">By</dt>
              <dd>{detail.actor ? `${detail.actor.name} (${detail.actor.email})` : 'System'}</dd>
              <dt className="text-muted-foreground">Target</dt>
              <dd className="font-mono text-[0.8125rem] break-all">
                {detail.entityType ? `${detail.entityType} ${detail.entityId ?? ''}` : '—'}
              </dd>
              <dt className="text-muted-foreground">IP address</dt>
              <dd className="font-mono text-[0.8125rem]">{detail.ip ?? '—'}</dd>
              <dt className="text-muted-foreground">Browser</dt>
              <dd className="text-[0.8125rem] break-words">{detail.userAgent ?? '—'}</dd>
              <dt className="text-muted-foreground">Request</dt>
              <dd className="font-mono text-[0.8125rem] break-all">{detail.requestId ?? '—'}</dd>
              {detail.metadata !== null && detail.metadata !== undefined && (
                <>
                  <dt className="col-span-2 mt-2 text-muted-foreground">Details</dt>
                  <dd className="col-span-2">
                    <pre className="max-h-60 overflow-auto rounded-md bg-muted p-3 font-mono text-xs">
                      {JSON.stringify(detail.metadata, null, 2)}
                    </pre>
                  </dd>
                </>
              )}
            </dl>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
