'use client';

import { useMemo, useState } from 'react';
import type { DateRange } from 'react-day-picker';
import { formats } from '@/config/formats';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import type { ListQuery } from '@/lib/api/types';
import type { SortState } from './types';

export type FilterValues = Record<string, string | readonly string[] | undefined>;

export interface DataTableQueryState {
  page: number;
  pageSize: number;
  sort?: SortState | undefined;
  search: string;
  dateRange?: DateRange | undefined;
  filters: FilterValues;
}

/** Start or end of a calendar day in the user's time zone, as an instant the backend can compare. */
const dayStart = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).toISOString();
const dayEnd = (d: Date) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999).toISOString();

/**
 * Table state → the backend's list query standard
 * (`page`, `pageSize`, `q`, `sort=-field`, `createdFrom`/`createdTo`, `filter=a,b`).
 */
export function toListQuery(state: DataTableQueryState): ListQuery {
  const query: ListQuery = { page: state.page, pageSize: state.pageSize };
  const q = state.search.trim();
  if (q) query.q = q;
  if (state.sort) query.sort = `${state.sort.desc ? '-' : ''}${state.sort.id}`;
  if (state.dateRange?.from) query.createdFrom = dayStart(state.dateRange.from);
  if (state.dateRange?.to) query.createdTo = dayEnd(state.dateRange.to);
  for (const [key, value] of Object.entries(state.filters)) {
    const joined = typeof value === 'string' ? value : value?.join(',');
    if (joined) query[key] = joined;
  }
  return query;
}

/**
 * Server-side table state: every change that alters the result set returns to page 1, and the
 * search text is debounced before it reaches `query`.
 */
export function useDataTableState(
  options: { defaultSort?: SortState; defaultPageSize?: number } = {},
) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSizeState] = useState(
    options.defaultPageSize ?? formats.pagination.defaultPageSize,
  );
  const [sort, setSortState] = useState<SortState | undefined>(options.defaultSort);
  const [search, setSearchState] = useState('');
  const [dateRange, setDateRangeState] = useState<DateRange | undefined>();
  const [filters, setFiltersState] = useState<FilterValues>({});
  const debouncedSearch = useDebouncedValue(search, 300);

  const resetting =
    <V>(set: (v: V) => void) =>
    (v: V) => {
      set(v);
      setPage(1);
    };

  const query = useMemo(
    () => toListQuery({ page, pageSize, sort, search: debouncedSearch, dateRange, filters }),
    [page, pageSize, sort, debouncedSearch, dateRange, filters],
  );

  return {
    page,
    pageSize,
    sort,
    search,
    dateRange,
    filters,
    query,
    setPage,
    setPageSize: resetting(setPageSizeState),
    setSort: resetting(setSortState),
    setSearch: resetting(setSearchState),
    setDateRange: resetting(setDateRangeState),
    setFilter: (key: string, value: FilterValues[string]) => {
      setFiltersState((f) => ({ ...f, [key]: value }));
      setPage(1);
    },
    clearFilters: () => {
      setFiltersState({});
      setDateRangeState(undefined);
      setSearchState('');
      setPage(1);
    },
  };
}

export type DataTableStateApi = ReturnType<typeof useDataTableState>;
