'use client';

import { Pencil, Plus, Tags, Trash2 } from 'lucide-react';
import { useState } from 'react';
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
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { usePermissions } from '@/hooks/use-auth';
import { formatDate, formatRelative } from '@/lib/format';
import { toastApiError } from '@/lib/forms/server-errors';
import {
  type Category,
  useDeleteCategoryMutation,
  useListCategoriesQuery,
} from '../categories.api';
import { CategoryDialog } from './category-dialog';

const ANY = 'any';

/** `id` of a sortable column is the backend's sort field. */
const columns: DataTableColumn<Category>[] = [
  {
    id: 'name',
    header: 'Name',
    sortable: true,
    hideable: false,
    cell: (c) => (
      <div className="min-w-0">
        <p className="truncate font-medium">{c.name}</p>
        {c.description && (
          <p className="truncate text-[0.8125rem] text-muted-foreground">{c.description}</p>
        )}
      </div>
    ),
  },
  {
    id: 'slug',
    header: 'Slug',
    cell: (c) => <span className="font-mono text-[0.8125rem] text-muted-foreground">{c.slug}</span>,
  },
  {
    id: 'isActive',
    header: 'Status',
    cell: (c) => (
      <Badge variant={c.isActive ? 'success' : 'outline'}>
        {c.isActive ? 'Active' : 'Inactive'}
      </Badge>
    ),
  },
  {
    id: 'updatedAt',
    header: 'Updated',
    sortable: true,
    cell: (c) => <span className="text-muted-foreground">{formatRelative(c.updatedAt)}</span>,
  },
  {
    id: 'createdAt',
    header: 'Created',
    sortable: true,
    defaultHidden: true,
    cell: (c) => <span className="text-muted-foreground">{formatDate(c.createdAt)}</span>,
  },
];

/** Sample module: list with search, filter, sort and pages; add, edit and delete. */
export function CategoriesPage() {
  const { can } = usePermissions();
  const table = useDataTableState({ defaultSort: { id: 'name', desc: false } });
  const { data, isLoading, isFetching, error, refetch } = useListCategoriesQuery(table.query);
  const [deleteCategory] = useDeleteCategoryMutation();

  const [dialog, setDialog] = useState<'form' | 'delete' | null>(null);
  // Kept while a dialog closes, so its text doesn't change during the exit animation.
  const [target, setTarget] = useState<Category>();
  const open = (kind: 'form' | 'delete', category?: Category) => {
    setTarget(category);
    setDialog(kind);
  };
  const dialogProps = (kind: 'form' | 'delete') => ({
    open: dialog === kind,
    onOpenChange: (isOpen: boolean) => setDialog(isOpen ? kind : null),
  });

  const rowActions = (): RowAction<Category>[] => [
    ...(can('categories:update')
      ? [{ label: 'Edit', icon: Pencil, onSelect: (c: Category) => open('form', c) }]
      : []),
    ...(can('categories:delete')
      ? [
          {
            label: 'Delete',
            icon: Trash2,
            destructive: true,
            onSelect: (c: Category) => open('delete', c),
          },
        ]
      : []),
  ];

  const isActive = table.filters.isActive as string | undefined;
  const filtered = Boolean(table.search || table.dateRange || isActive);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Categories"
        description="Group related items and decide which groups are in use."
        actions={
          <Can permission="categories:create">
            <Button onClick={() => open('form')}>
              <Plus />
              Add category
            </Button>
          </Can>
        }
      />

      <DataTable
        caption="Categories"
        columns={columns}
        data={data?.data ?? []}
        getRowId={(c) => c.id}
        rowLabel={(c) => c.name}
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
          placeholder: 'Search categories…',
        }}
        dateRange={{
          value: table.dateRange,
          onChange: table.setDateRange,
          placeholder: 'Created any time',
        }}
        filters={
          <Select
            value={isActive ?? ANY}
            onValueChange={(v) => table.setFilter('isActive', v === ANY ? undefined : v)}
          >
            <SelectTrigger aria-label="Status" className="w-full sm:w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ANY}>Any status</SelectItem>
              <SelectItem value="true">Active</SelectItem>
              <SelectItem value="false">Inactive</SelectItem>
            </SelectContent>
          </Select>
        }
        hasActiveFilters={filtered}
        onClearFilters={table.clearFilters}
        rowActions={rowActions}
        isLoading={isLoading}
        isFetching={isFetching && !isLoading}
        error={error ?? null}
        onRetry={refetch}
        empty={
          filtered
            ? {
                icon: Tags,
                title: 'No categories match',
                description: 'Try a different search or clear the filters.',
              }
            : { icon: Tags, title: 'No categories yet', description: 'Add the first one to start.' }
        }
      />

      <CategoryDialog category={target} {...dialogProps('form')} />
      <ConfirmDialog
        {...dialogProps('delete')}
        title={`Delete ${target?.name ?? 'category'}?`}
        description="This can’t be undone. To stop using it but keep it, make it inactive instead."
        confirmLabel="Delete"
        destructive
        onConfirm={async () => {
          if (!target) return;
          try {
            await deleteCategory({ id: target.id }).unwrap();
            toast.success(`${target.name} is deleted`);
          } catch (caught) {
            toastApiError(caught, 'Couldn’t delete the category');
            throw caught;
          }
        }}
      />
    </div>
  );
}
