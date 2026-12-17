'use client';

import { RotateCw, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/**
 * Something failed to load: say what happened and offer a retry. `onRetry` may return a
 * promise; the button shows progress until it settles.
 */
export function ErrorState({
  title = 'This content didn’t load',
  description = 'Check your connection and try again. If it keeps happening, contact support.',
  requestId,
  onRetry,
  retryLabel = 'Try again',
  className,
}: {
  title?: string;
  description?: string;
  /** Backend request id, shown so support can find the failing request. */
  requestId?: string;
  onRetry?: () => unknown;
  retryLabel?: string;
  className?: string;
}) {
  const [retrying, setRetrying] = useState(false);
  const retry = async () => {
    setRetrying(true);
    try {
      await onRetry?.();
    } finally {
      setRetrying(false);
    }
  };
  return (
    <div
      role="alert"
      className={cn('flex flex-col items-center justify-center px-6 py-12 text-center', className)}
    >
      <div className="mb-4 grid size-11 place-items-center rounded-xl bg-destructive-soft text-destructive">
        <TriangleAlert className="size-5" aria-hidden />
      </div>
      <h3 className="text-base font-semibold">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{description}</p>
      {requestId && (
        <p className="mt-2 text-xs text-muted-foreground">
          Reference <code className="font-mono">{requestId}</code>
        </p>
      )}
      {onRetry && (
        <Button variant="outline" className="mt-5" onClick={() => void retry()} loading={retrying}>
          <RotateCw />
          {retryLabel}
        </Button>
      )}
    </div>
  );
}
