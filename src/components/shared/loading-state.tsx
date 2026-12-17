import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';

/** Centered spinner with a short label, for whole sections or pages. */
export function LoadingState({
  label = 'Loading…',
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex items-center justify-center gap-2.5 py-12 text-sm text-muted-foreground',
        className,
      )}
    >
      <Spinner decorative className="size-5 text-primary" />
      {label}
    </div>
  );
}
