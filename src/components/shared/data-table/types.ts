import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

export interface DataTableColumn<T> {
  /** Stable id; also the backend sort field when `sortable`. */
  id: string;
  header: string;
  cell: (row: T) => ReactNode;
  sortable?: boolean;
  /** Can be hidden from the "Columns" menu (default true). */
  hideable?: boolean;
  /** Hidden until the user turns it on. */
  defaultHidden?: boolean;
  align?: 'left' | 'right' | 'center';
  className?: string;
}

export interface SortState {
  id: string;
  desc: boolean;
}

export interface RowAction<T> {
  label: string;
  icon?: LucideIcon;
  onSelect: (row: T) => void;
  destructive?: boolean;
  disabled?: boolean;
}
