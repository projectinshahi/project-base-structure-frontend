import type { ReactNode } from 'react';
import { EmptyState } from './empty-state';
import { ErrorState } from './error-state';
import { LoadingState } from './loading-state';

export interface DataStateError {
  message?: string;
  requestId?: string;
}

/**
 * One place for the loading → error → empty → content sequence of any async view
 * (works directly with RTK Query flags: `isLoading`, `error`, `refetch`).
 */
export function DataState({
  isLoading,
  error,
  isEmpty,
  onRetry,
  loading,
  empty,
  children,
}: {
  isLoading: boolean;
  error?: DataStateError | null | undefined;
  isEmpty?: boolean;
  onRetry?: () => unknown;
  /** Custom loading UI (e.g. skeletons matching the content). */
  loading?: ReactNode;
  /** Custom empty UI. */
  empty?: ReactNode;
  children: ReactNode;
}) {
  if (isLoading) return loading ?? <LoadingState />;
  if (error) {
    return (
      <ErrorState
        {...(error.message ? { description: error.message } : {})}
        {...(error.requestId ? { requestId: error.requestId } : {})}
        {...(onRetry ? { onRetry } : {})}
      />
    );
  }
  if (isEmpty) return empty ?? <EmptyState title="Nothing here yet" />;
  return children;
}
