'use client';

import {
  Download,
  KeyRound,
  Pencil,
  ShieldCheck,
  UserCheck,
  UserPlus,
  Users,
  UserX,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Can } from '@/components/auth/can';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import {
  DataTable,
  type DataTableColumn,
  type RowAction,
  useDataTableState,
} from '@/components/shared/data-table';
import { PageHeader } from '@/components/shared/page-header';
import { UserAvatar } from '@/components/shared/user-avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAuth, usePermissions } from '@/hooks/use-auth';
import { exportCsv } from '@/lib/csv';
import { formatDate, formatRelative } from '@/lib/format';
import { toastApiError } from '@/lib/forms/server-errors';
import { useListRolesQuery } from '@/features/roles/roles.api';
import {
  type User,
  useListUsersQuery,
  useSendPasswordResetMutation,
  useSetUserStatusMutation,
} from '../users.api';
import { CreateUserDialog, EditUserDialog, UserRolesDialog } from './user-dialogs';

const ANY = 'any';

const columns: DataTableColumn<User>[] = [
  {
    id: 'name',
    header: 'User',
    sortable: true,
    hideable: false,
    cell: (u) => (
      <div className="flex min-w-0 items-center gap-3">
        <UserAvatar name={u.name} avatarUrl={u.avatarUrl} />
        <div className="min-w-0">
          <p className="truncate font-medium">{u.name}</p>
          <p className="truncate text-[0.8125rem] text-muted-foreground">{u.email}</p>
        </div>
      </div>
    ),
  },
  {
    id: 'roles',
    header: 'Roles',
    cell: (u) =>
      u.roles.length ? (
        <div className="flex flex-wrap gap-1">
          {u.roles.map((r) => (
            <Badge key={r.id} variant="secondary">
              {r.name}
            </Badge>
          ))}
        </div>
      ) : (
        <span className="text-muted-foreground">—</span>
      ),
  },
  {
    id: 'status',
    header: 'Status',
    cell: (u) => (
      <Badge variant={u.status === 'ACTIVE' ? 'success' : 'outline'}>
        {u.status === 'ACTIVE' ? 'Active' : 'Inactive'}
      </Badge>
    ),
  },
  {
    id: 'verified',
    header: 'Email',
    cell: (u) =>
      u.emailVerified ? (
        <span className="text-muted-foreground">Verified</span>
      ) : (
        <Badge variant="warning">Unverified</Badge>
      ),
  },
  {
    id: 'lastLoginAt',
    header: 'Last sign-in',
    sortable: true,
    cell: (u) => (
      <span className="text-muted-foreground">
        {u.lastLoginAt ? formatRelative(u.lastLoginAt) : 'Never'}
      </span>
    ),
  },
  {
    id: 'createdAt',
    header: 'Created',
    sortable: true,
    defaultHidden: true,
    cell: (u) => <span className="text-muted-foreground">{formatDate(u.createdAt)}</span>,
  },
];

const CSV_COLUMNS = [
  { header: 'Name', value: (u: User) => u.name },
  { header: 'Email', value: (u: User) => u.email },
  { header: 'Roles', value: (u: User) => u.roles.map((r) => r.name).join('; ') },
  { header: 'Status', value: (u: User) => u.status },
  { header: 'Email verified', value: (u: User) => (u.emailVerified ? 'yes' : 'no') },
  { header: 'Last sign-in', value: (u: User) => u.lastLoginAt ?? '' },
  { header: 'Created', value: (u: User) => u.createdAt },
];

type Dialog = 'create' | 'edit' | 'roles' | 'status' | 'reset' | null;

/** User administration: list, search, filters, invite, edit, roles, status and password reset. */
export function UsersPage() {
  const { can } = usePermissions();
  const { user: me } = useAuth();
  const table = useDataTableState({ defaultSort: { id: 'createdAt', desc: true } });
  const { data, isLoading, isFetching, error, refetch } = useListUsersQuery(table.query);
  const roles = useListRolesQuery(undefined, { skip: !can('roles:read') });
  const [setStatus] = useSetUserStatusMutation();
  const [sendReset] = useSendPasswordResetMutation();

  // Selected rows by id, so a selection spanning several pages can still be exported.
  const [selected, setSelected] = useState<ReadonlyMap<string, User>>(new Map());
  const [dialog, setDialog] = useState<Dialog>(null);
  // Kept while a dialog closes, so its text doesn't change during the exit animation.
  const [target, setTarget] = useState<User>();
  const selectedIds = useMemo(() => new Set(selected.keys()), [selected]);
  const onSelectionChange = (ids: Set<string>) =>
    setSelected((previous) => {
      const next = new Map<string, User>();
      for (const id of ids) {
        const row = previous.get(id) ?? data?.data.find((u) => u.id === id);
        if (row) next.set(id, row);
      }
      return next;
    });

  const roleOptions = useMemo(
    () =>
      roles.data?.map((r) => ({
        value: r.id,
        label: r.name,
        ...(r.description ? { description: r.description } : {}),
      })),
    [roles.data],
  );

  const open = (kind: Exclude<Dialog, null | 'create'>) => (user: User) => {
    setTarget(user);
    setDialog(kind);
  };
  const dialogProps = (kind: Dialog) => ({
    open: dialog === kind,
    onOpenChange: (isOpen: boolean) => setDialog(isOpen ? kind : null),
  });

  const rowActions = (u: User): RowAction<User>[] => {
    const self = u.id === me?.id;
    const actions: RowAction<User>[] = [];
    if (can('users:update'))
      actions.push({ label: 'Edit details', icon: Pencil, onSelect: open('edit') });
    if (can('users:assign-roles') && roleOptions) {
      actions.push({
        label: 'Change roles',
        icon: ShieldCheck,
        onSelect: open('roles'),
        disabled: self,
      });
    }
    if (can('users:reset-password')) {
      actions.push({
        label: 'Send password reset',
        icon: KeyRound,
        onSelect: open('reset'),
        disabled: self || u.status !== 'ACTIVE',
      });
    }
    if (can('users:update-status')) {
      actions.push(
        u.status === 'ACTIVE'
          ? {
              label: 'Deactivate',
              icon: UserX,
              destructive: true,
              disabled: self,
              onSelect: open('status'),
            }
          : { label: 'Activate', icon: UserCheck, onSelect: open('status') },
      );
    }
    return actions;
  };

  const status = table.filters.status as string | undefined;
  const role = table.filters.role as string | undefined;
  const verified = table.filters.verified as string | undefined;
  const filterSelect = (
    key: string,
    value: string | undefined,
    label: string,
    options: readonly { value: string; label: string }[],
  ) => (
    <Select
      value={value ?? ANY}
      onValueChange={(v) => table.setFilter(key, v === ANY ? undefined : v)}
    >
      <SelectTrigger aria-label={label} className="w-full sm:w-40">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ANY}>Any {label.toLowerCase()}</SelectItem>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );

  const deactivating = target?.status === 'ACTIVE';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users"
        description="Everyone with an account. Invite people, adjust their roles and control access."
        actions={
          <Can permission="users:create">
            <Button onClick={() => setDialog('create')}>
              <UserPlus />
              Invite user
            </Button>
          </Can>
        }
      />

      <DataTable
        caption="Users"
        columns={columns}
        data={data?.data ?? []}
        getRowId={(u) => u.id}
        rowLabel={(u) => u.name}
        total={data?.meta.totalItems ?? 0}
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
          placeholder: 'Created any time',
        }}
        filters={
          <>
            {filterSelect('status', status, 'Status', [
              { value: 'ACTIVE', label: 'Active' },
              { value: 'INACTIVE', label: 'Inactive' },
            ])}
            {roles.data &&
              filterSelect(
                'role',
                role,
                'Role',
                roles.data.map((r) => ({ value: r.name, label: r.name })),
              )}
            {filterSelect('verified', verified, 'Email', [
              { value: 'true', label: 'Verified' },
              { value: 'false', label: 'Unverified' },
            ])}
          </>
        }
        hasActiveFilters={Boolean(table.search || table.dateRange || status || role || verified)}
        onClearFilters={table.clearFilters}
        selection={{ selected: selectedIds, onChange: onSelectionChange }}
        bulkActions={(ids) => (
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              // Prefer the row on screen: it may have been edited since it was selected.
              const rows = ids.flatMap(
                (id) => data?.data.find((u) => u.id === id) ?? selected.get(id) ?? [],
              );
              exportCsv(`users-${new Date().toISOString().slice(0, 10)}`, rows, CSV_COLUMNS);
              toast.success(`Exported ${rows.length.toString()} users`);
            }}
          >
            <Download />
            Export CSV
          </Button>
        )}
        rowActions={rowActions}
        isLoading={isLoading}
        isFetching={isFetching && !isLoading}
        error={error ?? null}
        onRetry={refetch}
        empty={{
          icon: Users,
          title: 'No users match',
          description: 'Try a different search or clear the filters.',
        }}
      />

      {can('users:create') && (
        <CreateUserDialog
          {...dialogProps('create')}
          roleOptions={can('users:assign-roles') ? roleOptions : undefined}
        />
      )}
      <EditUserDialog user={target} {...dialogProps('edit')} />
      {roleOptions && (
        <UserRolesDialog user={target} roleOptions={roleOptions} {...dialogProps('roles')} />
      )}

      <ConfirmDialog
        {...dialogProps('status')}
        title={
          deactivating
            ? `Deactivate ${target?.name ?? 'user'}?`
            : `Activate ${target?.name ?? 'user'}?`
        }
        description={
          deactivating
            ? 'They are signed out everywhere and can’t sign in until reactivated. Their data stays.'
            : 'They can sign in again with their existing password.'
        }
        confirmLabel={deactivating ? 'Deactivate' : 'Activate'}
        destructive={deactivating}
        onConfirm={async () => {
          if (!target) return;
          try {
            await setStatus({
              id: target.id,
              status: deactivating ? 'INACTIVE' : 'ACTIVE',
            }).unwrap();
            toast.success(
              deactivating ? `${target.name} is deactivated` : `${target.name} is active again`,
            );
          } catch (caught) {
            toastApiError(caught, deactivating ? 'Couldn’t deactivate' : 'Couldn’t activate');
            throw caught;
          }
        }}
      />
      <ConfirmDialog
        {...dialogProps('reset')}
        title={`Send a password reset to ${target?.name ?? 'this user'}?`}
        description={`A single-use link goes to ${target?.email ?? 'their email'}. Their current password keeps working until they use it.`}
        confirmLabel="Send link"
        onConfirm={async () => {
          if (!target) return;
          try {
            await sendReset({ id: target.id }).unwrap();
            toast.success(`Reset link sent to ${target.email}`);
          } catch (caught) {
            toastApiError(caught, 'Couldn’t send the link');
            throw caught;
          }
        }}
      />
    </div>
  );
}
