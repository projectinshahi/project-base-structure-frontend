'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { formats } from '@/config/formats';
import { formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';

/** Page numbers to show: first, last, and a window around the current page ("…" = gap). */
export function pageWindow(page: number, totalPages: number): (number | '…')[] {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
  const pages = new Set([1, totalPages, page - 1, page, page + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);
  const result: (number | '…')[] = [];
  for (const p of sorted) {
    const prev = result.at(-1);
    if (typeof prev === 'number' && p - prev > 1) result.push(p - prev === 2 ? prev + 1 : '…');
    result.push(p);
  }
  return result;
}

/**
 * Goes to the last page when the current one no longer exists, e.g. after deleting its only row.
 * `total` undefined = not loaded yet.
 */
export function useClampedPage(
  page: number,
  pageSize: number,
  total: number | undefined,
  onPageChange: (page: number) => void,
) {
  const last = total === undefined ? page : Math.max(1, Math.ceil(total / pageSize));
  useEffect(() => {
    if (page > last) onPageChange(last);
  }, [page, last, onPageChange]);
}

/** Server-side pagination: range summary, page size, and page navigation. */
export function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = formats.pagination.pageSizeOptions,
  className,
}: {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: readonly number[];
  className?: string;
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  return (
    <nav
      aria-label="Pagination"
      className={cn(
        'flex flex-col-reverse items-center justify-between gap-3 sm:flex-row',
        className,
      )}
    >
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <p className="tabular" aria-live="polite">
          {total === 0
            ? 'No results'
            : `${formatNumber(from)}–${formatNumber(to)} of ${formatNumber(total)}`}
        </p>
        {onPageSizeChange && (
          <Select value={String(pageSize)} onValueChange={(v) => onPageSizeChange(Number(v))}>
            <SelectTrigger size="sm" className="w-auto gap-1.5" aria-label="Rows per page">
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="start">
              {pageSizeOptions.map((size) => (
                <SelectItem key={size} value={String(size)}>
                  {size} / page
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
        >
          <ChevronLeft />
        </Button>
        <div className="hidden items-center gap-1 sm:flex">
          {pageWindow(page, totalPages).map((p, i) =>
            p === '…' ? (
              <span
                key={`gap-${i.toString()}`}
                className="w-8 text-center text-sm text-muted-foreground"
              >
                …
              </span>
            ) : (
              <Button
                key={p}
                variant={p === page ? 'outline' : 'ghost'}
                size="icon-sm"
                className={cn('tabular', p === page && 'border-primary/40 text-primary')}
                onClick={() => onPageChange(p)}
                aria-current={p === page ? 'page' : undefined}
                aria-label={`Page ${p.toString()}`}
              >
                {p}
              </Button>
            ),
          )}
        </div>
        <span className="px-2 text-sm text-muted-foreground tabular sm:hidden">
          {page} / {totalPages}
        </span>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="Next page"
        >
          <ChevronRight />
        </Button>
      </div>
    </nav>
  );
}
