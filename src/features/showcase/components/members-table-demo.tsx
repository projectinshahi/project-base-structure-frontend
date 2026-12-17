'use client';

import { Download, Eye, Pencil, Trash2, UserX, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { DataTable, type DataTableColumn, useDataTableState } from '@/components/shared/data-table';
import { MultiSelect } from '@/components/shared/multi-select';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { formatDate } from '@/lib/format';
import { type DemoMember, type DemoServerMode, queryDemoMembers } from '../demo-data';

const STATUS_BADGE = { active: 'success', invited: 'info', suspended: 'warning' } as const;

const columns: DataTableColumn<DemoMember>[] = [
  {
    id: 'name',
    header: 'Name',
    sortable: true,
    hideable: false,
    cell: (m) => (
      <div className="min-w-0">
        <p className="truncate font-medium">{m.name}</p>
        <p className="truncate text-xs text-muted-foreground">{m.email}</p>
      </div>
    ),
  },
  { id: 'role', header: 'Role', cell: (m) => <span className="capitalize">{m.role}</span> },
  {
    id: 'status',
    header: 'Status',
    cell: (m) => (
      <Badge variant={STATUS_BADGE[m.status]} className="capitalize">
        {m.status}
      </Badge>
    ),
  },
  {
    id: 'createdAt',
    header: 'Joined',
    sortable: true,
    align: 'right',
    className: 'tabular whitespace-nowrap',
    cell: (m) => formatDate(m.createdAt),
  },
  {
    id: 'id',
    header: 'ID',
    defaultHidden: true,
    className: 'font-mono text-xs',
    cell: (m) => m.id,
  },
];

const MODES: { value: DemoServerMode; label: string }[] = [
  { value: 'normal', label: 'Normal' },
  { value: 'slow', label: 'Slow' },
  { value: 'error', label: 'Error' },
  { value: 'empty', label: 'Empty' },
];

/**
 * The reusable DataTable wired to a simulated server (search, filters, date range, sorting,
 * pagination, selection, row and bulk actions). Real modules swap the fake query for RTK Query.
 */
export function MembersTableDemo() {
  const table = useDataTableState({
    defaultSort: { id: 'createdAt', desc: true },
    defaultPageSize: 10,
  });
  const [mode, setMode] = useState<DemoServerMode>('normal');
  const [attempt, setAttempt] = useState(0);
  // The response remembers which request it answers: while they differ, a fetch is in flight.
  const requestKey = JSON.stringify([table.query, mode, attempt]);
  const [response, setResponse] = useState<{
    key: string;
    data?: { data: DemoMember[]; total: number };
    error?: string;
  }>();
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  // Kept after closing so the dialog text doesn't change during its exit animation.
  const [pendingDelete, setPendingDelete] = useState<DemoMember>();
  const [deleteOpen, setDeleteOpen] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    queryDemoMembers(table.query, mode, controller.signal).then(
      (data) => setResponse({ key: requestKey, data }),
      (e: unknown) =>
        setResponse({ key: requestKey, error: e instanceof Error ? e.message : 'Unknown error' }),
    );
    return () => controller.abort();
  }, [requestKey, table.query, mode]);

  const fetching = response?.key !== requestKey;
  const result = response?.data;
  const error = fetching ? undefined : response?.error;

  const roles = (table.filters.role as string[] | undefined) ?? [];
  const statuses = (table.filters.status as string[] | undefined) ?? [];

  return (
    <div className="space-y-4">
      <RadioGroup
        value={mode}
        onValueChange={(v) => setMode(v as DemoServerMode)}
        className="flex flex-wrap gap-x-5 gap-y-2"
        aria-label="Simulated server response"
      >
        <span className="w-full text-sm text-muted-foreground sm:w-auto">Simulated response:</span>
        {MODES.map((m) => (
          <div key={m.value} className="flex items-center gap-2">
            <RadioGroupItem value={m.value} id={`mode-${m.value}`} />
            <Label htmlFor={`mode-${m.value}`} className="font-normal">
              {m.label}
            </Label>
          </div>
        ))}
      </RadioGroup>

      <DataTable
        caption="Team members"
        columns={columns}
        data={result?.data ?? []}
        getRowId={(m) => m.id}
        rowLabel={(m) => m.name}
        total={result?.total ?? 0}
        page={table.page}
        pageSize={table.pageSize}
        onPageChange={table.setPage}
        onPageSizeChange={table.setPageSize}
        sort={table.sort}
        onSortChange={table.setSort}
        search={{
          value: table.search,
          onChange: table.setSearch,
          placeholder: 'Search name or email…',
        }}
        dateRange={{
          value: table.dateRange,
          onChange: table.setDateRange,
          placeholder: 'Joined any time',
        }}
        filters={
          <>
            <MultiSelect
              aria-label="Role"
              className="w-full sm:w-40"
              placeholder="Any role"
              options={[
                { value: 'admin', label: 'Admin' },
                { value: 'manager', label: 'Manager' },
                { value: 'member', label: 'Member' },
              ]}
              value={roles}
              onValueChange={(v) => table.setFilter('role', v)}
            />
            <MultiSelect
              aria-label="Status"
              className="w-full sm:w-40"
              placeholder="Any status"
              options={[
                { value: 'active', label: 'Active' },
                { value: 'invited', label: 'Invited' },
                { value: 'suspended', label: 'Suspended' },
              ]}
              value={statuses}
              onValueChange={(v) => table.setFilter('status', v)}
            />
          </>
        }
        hasActiveFilters={Boolean(
          table.search || table.dateRange || roles.length || statuses.length,
        )}
        onClearFilters={table.clearFilters}
        selection={{ selected, onChange: setSelected }}
        bulkActions={(ids) => (
          <>
            <Button
              size="sm"
              variant="outline"
              onClick={() => toast.success(`Exported ${ids.length.toString()} members`)}
            >
              <Download />
              Export
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                toast.success(`Suspended ${ids.length.toString()} members`);
                setSelected(new Set());
              }}
            >
              <UserX />
              Suspend
            </Button>
          </>
        )}
        rowActions={() => [
          { label: 'View profile', icon: Eye, onSelect: (m) => toast(`Opening ${m.name}`) },
          { label: 'Edit', icon: Pencil, onSelect: (m) => toast(`Editing ${m.name}`) },
          {
            label: 'Delete',
            icon: Trash2,
            destructive: true,
            onSelect: (m) => {
              setPendingDelete(m);
              setDeleteOpen(true);
            },
          },
        ]}
        isLoading={fetching && !result}
        isFetching={fetching && Boolean(result)}
        error={error ? { message: error, requestId: 'req_demo_7f3a' } : null}
        onRetry={() => setAttempt((a) => a + 1)}
        empty={{
          icon: Users,
          title: 'No members match',
          description: 'Try a different search or clear the filters.',
        }}
      />

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`Delete ${pendingDelete?.name ?? 'member'}?`}
        description="They lose access immediately. Their past activity stays in the audit log."
        confirmLabel="Delete member"
        destructive
        onConfirm={async () => {
          await new Promise((r) => setTimeout(r, 700));
          toast.success(`Deleted ${pendingDelete?.name ?? 'member'}`);
        }}
      />
    </div>
  );
}
