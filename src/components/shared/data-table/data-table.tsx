'use client';

import {
  ArrowDown,
  ArrowUp,
  ChevronsUpDown,
  Columns3,
  type LucideIcon,
  MoreHorizontal,
  SearchX,
  X,
} from 'lucide-react';
import { Fragment, type ReactNode, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { type DateRange, DateRangePicker } from '../date-picker';
import { EmptyState } from '../empty-state';
import { ErrorState } from '../error-state';
import { Pagination, useClampedPage } from '../pagination';
import { SearchInput } from '../search-input';
import type { DataTableColumn, RowAction, SortState } from './types';

export interface DataTableProps<T> {
  columns: readonly DataTableColumn<T>[];
  data: readonly T[];
  getRowId: (row: T) => string;
  /** Accessible table name, e.g. "Customers". */
  caption: string;
  /** Total rows on the server (drives pagination). */
  total: number;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  sort?: SortState | undefined;
  onSortChange?: (sort: SortState | undefined) => void;
  /** Search box in the toolbar. */
  search?: { value: string; onChange: (value: string) => void; placeholder?: string };
  /** Date range filter in the toolbar. */
  dateRange?: {
    value: DateRange | undefined;
    onChange: (value: DateRange | undefined) => void;
    placeholder?: string;
  };
  /** Extra filter controls (selects, multi-selects…) shown in the toolbar. */
  filters?: ReactNode;
  /** Shows "Clear filters" when true. */
  hasActiveFilters?: boolean;
  onClearFilters?: () => void;
  /** Enables row selection (checkboxes). */
  selection?: { selected: ReadonlySet<string>; onChange: (selected: Set<string>) => void };
  /** Actions for the selected rows, shown in place of the toolbar while rows are selected. */
  bulkActions?: (selectedIds: string[]) => ReactNode;
  rowActions?: (row: T) => RowAction<T>[];
  /** Short label for a row, used in accessible names ("Actions for Ada Lovelace"). */
  rowLabel?: (row: T) => string;
  isLoading?: boolean;
  /** Fetching in the background (keeps rows visible, dims them). */
  isFetching?: boolean;
  error?: { message?: string; requestId?: string } | null | undefined;
  onRetry?: () => unknown;
  empty?: { icon?: LucideIcon; title: string; description?: string; action?: ReactNode };
  className?: string;
}

function SortIcon({ state }: { state: false | 'asc' | 'desc' }) {
  if (state === 'asc') return <ArrowUp className="size-3.5 text-foreground" />;
  if (state === 'desc') return <ArrowDown className="size-3.5 text-foreground" />;
  return <ChevronsUpDown className="size-3.5 opacity-50 group-hover:opacity-100" />;
}

/**
 * Server-driven data table: the caller owns the data and the query state (see
 * `useDataTableState`), the table renders states, sorting, selection, row actions,
 * column visibility and pagination.
 */
export function DataTable<T>({
  columns,
  data,
  getRowId,
  caption,
  total,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  sort,
  onSortChange,
  search,
  dateRange,
  filters,
  hasActiveFilters,
  onClearFilters,
  selection,
  bulkActions,
  rowActions,
  rowLabel,
  isLoading = false,
  isFetching = false,
  error,
  onRetry,
  empty = { title: 'No results', description: 'Try a different search or clear the filters.' },
  className,
}: DataTableProps<T>) {
  const [hidden, setHidden] = useState<Set<string>>(
    () => new Set(columns.filter((c) => c.defaultHidden).map((c) => c.id)),
  );
  useClampedPage(
    page,
    pageSize,
    isLoading || isFetching || error ? undefined : total,
    onPageChange,
  );
  const visible = useMemo(() => columns.filter((c) => !hidden.has(c.id)), [columns, hidden]);
  const hideable = columns.filter((c) => c.hideable !== false);
  const ids = data.map(getRowId);
  const selectedOnPage = selection ? ids.filter((id) => selection.selected.has(id)).length : 0;
  const allSelected = ids.length > 0 && selectedOnPage === ids.length;
  const selectedCount = selection?.selected.size ?? 0;
  const colSpan = visible.length + (selection ? 1 : 0) + (rowActions ? 1 : 0);

  const toggleSort = (column: DataTableColumn<T>) => {
    if (!onSortChange) return;
    if (sort?.id !== column.id) onSortChange({ id: column.id, desc: false });
    else if (!sort.desc) onSortChange({ id: column.id, desc: true });
    else onSortChange(undefined);
  };
  const toggleAll = () => {
    if (!selection) return;
    const next = new Set(selection.selected);
    for (const id of ids) {
      if (allSelected) next.delete(id);
      else next.add(id);
    }
    selection.onChange(next);
  };
  const toggleRow = (id: string) => {
    if (!selection) return;
    const next = new Set(selection.selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    selection.onChange(next);
  };

  const showToolbar = search || dateRange || filters || hideable.length > 0;
  const label = (row: T) => rowLabel?.(row) ?? getRowId(row);

  return (
    <div className={cn('overflow-hidden rounded-xl border bg-card shadow-xs', className)}>
      {showToolbar && (
        <div className="flex min-h-14 flex-col gap-2 border-b p-3 lg:flex-row lg:items-center">
          {selection && selectedCount > 0 ? (
            <div className="flex min-h-9 flex-1 animate-fade-up flex-wrap items-center gap-2">
              <span className="rounded-md bg-primary-soft px-2 py-1 text-sm font-medium text-primary tabular">
                {selectedCount} selected
              </span>
              {bulkActions?.([...selection.selected])}
              <Button variant="ghost" size="sm" onClick={() => selection.onChange(new Set())}>
                Clear selection
              </Button>
            </div>
          ) : (
            <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
              {search && (
                <SearchInput
                  value={search.value}
                  onValueChange={search.onChange}
                  placeholder={search.placeholder ?? 'Search…'}
                  className="w-full sm:w-64"
                />
              )}
              {filters}
              {dateRange && (
                <DateRangePicker
                  value={dateRange.value}
                  onValueChange={dateRange.onChange}
                  placeholder={dateRange.placeholder ?? 'Any date'}
                  className="w-full sm:w-auto"
                  aria-label="Filter by date"
                />
              )}
              {hasActiveFilters && onClearFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onClearFilters}
                  className="self-start text-muted-foreground sm:self-auto"
                >
                  <X />
                  Clear filters
                </Button>
              )}
            </div>
          )}
          {hideable.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="self-end lg:self-auto">
                  <Columns3 />
                  Columns
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
                  Show columns
                </DropdownMenuLabel>
                {hideable.map((c) => (
                  <DropdownMenuCheckboxItem
                    key={c.id}
                    checked={!hidden.has(c.id)}
                    onSelect={(e) => e.preventDefault()}
                    onCheckedChange={(checked) =>
                      setHidden((h) => {
                        const next = new Set(h);
                        if (checked) next.delete(c.id);
                        else if (visible.length > 1) next.add(c.id);
                        return next;
                      })
                    }
                  >
                    {c.header}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      )}

      <Table aria-label={caption} aria-busy={isLoading || isFetching || undefined}>
        <TableHeader className="bg-muted/40">
          <TableRow className="hover:bg-transparent">
            {selection && (
              <TableHead className="w-10 pl-4">
                <Checkbox
                  checked={allSelected ? true : selectedOnPage > 0 ? 'indeterminate' : false}
                  onCheckedChange={toggleAll}
                  disabled={ids.length === 0}
                  aria-label="Select all rows on this page"
                />
              </TableHead>
            )}
            {visible.map((c) => {
              const state = sort?.id === c.id ? (sort.desc ? 'desc' : 'asc') : false;
              return (
                <TableHead
                  key={c.id}
                  aria-sort={
                    state === 'asc' ? 'ascending' : state === 'desc' ? 'descending' : undefined
                  }
                  className={cn(
                    c.align === 'right' && 'text-right',
                    c.align === 'center' && 'text-center',
                    c.className,
                  )}
                >
                  {c.sortable && onSortChange ? (
                    <button
                      type="button"
                      onClick={() => toggleSort(c)}
                      className={cn(
                        'group -mx-1.5 inline-flex items-center gap-1 rounded-sm px-1.5 py-1 uppercase outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/70',
                        state && 'text-foreground',
                      )}
                    >
                      {c.header}
                      <SortIcon state={state} />
                    </button>
                  ) : (
                    c.header
                  )}
                </TableHead>
              );
            })}
            {rowActions && (
              <TableHead className="w-12">
                <span className="sr-only">Actions</span>
              </TableHead>
            )}
          </TableRow>
        </TableHeader>
        <TableBody className={cn('transition-opacity', isFetching && !isLoading && 'opacity-60')}>
          {isLoading ? (
            Array.from({ length: Math.min(pageSize, 6) }, (_, i) => (
              <TableRow key={`skeleton-${i.toString()}`} className="hover:bg-transparent">
                {selection && (
                  <TableCell className="pl-4">
                    <Skeleton className="size-4 rounded-[4px]" />
                  </TableCell>
                )}
                {visible.map((c, j) => (
                  <TableCell key={c.id}>
                    <Skeleton
                      className={cn(
                        'h-4',
                        j === 0 ? 'w-40' : 'w-20',
                        c.align === 'right' && 'ml-auto',
                      )}
                    />
                  </TableCell>
                ))}
                {rowActions && <TableCell />}
              </TableRow>
            ))
          ) : error ? (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={colSpan} className="whitespace-normal">
                <ErrorState
                  {...(error.message ? { description: error.message } : {})}
                  {...(error.requestId ? { requestId: error.requestId } : {})}
                  {...(onRetry ? { onRetry } : {})}
                />
              </TableCell>
            </TableRow>
          ) : data.length === 0 ? (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={colSpan} className="whitespace-normal">
                <EmptyState
                  icon={empty.icon ?? SearchX}
                  title={empty.title}
                  description={empty.description}
                  action={
                    empty.action ??
                    (hasActiveFilters && onClearFilters ? (
                      <Button variant="outline" size="sm" onClick={onClearFilters}>
                        Clear filters
                      </Button>
                    ) : undefined)
                  }
                />
              </TableCell>
            </TableRow>
          ) : (
            data.map((row) => {
              const id = getRowId(row);
              const isSelected = selection?.selected.has(id) ?? false;
              const actions = rowActions?.(row) ?? [];
              return (
                <TableRow key={id} data-state={isSelected ? 'selected' : undefined}>
                  {selection && (
                    <TableCell className="pl-4">
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={() => toggleRow(id)}
                        aria-label={`Select ${label(row)}`}
                      />
                    </TableCell>
                  )}
                  {visible.map((c) => (
                    <TableCell
                      key={c.id}
                      className={cn(
                        c.align === 'right' && 'text-right',
                        c.align === 'center' && 'text-center',
                        c.className,
                      )}
                    >
                      {c.cell(row)}
                    </TableCell>
                  ))}
                  {rowActions && (
                    <TableCell className="pr-3 text-right">
                      {actions.length > 0 && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`Actions for ${label(row)}`}
                            >
                              <MoreHorizontal />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-44">
                            {actions.map((action, i) => (
                              <Fragment key={action.label}>
                                {action.destructive && i > 0 && <DropdownMenuSeparator />}
                                <DropdownMenuItem
                                  variant={action.destructive ? 'destructive' : 'default'}
                                  disabled={action.disabled}
                                  onSelect={() => action.onSelect(row)}
                                >
                                  {action.icon && <action.icon />}
                                  {action.label}
                                </DropdownMenuItem>
                              </Fragment>
                            ))}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>

      {!error && (total > 0 || page > 1) && (
        <div className="border-t px-3 py-2.5">
          <Pagination
            page={page}
            pageSize={pageSize}
            total={total}
            onPageChange={onPageChange}
            {...(onPageSizeChange ? { onPageSizeChange } : {})}
          />
        </div>
      )}
    </div>
  );
}
