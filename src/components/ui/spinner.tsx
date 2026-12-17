import { LoaderCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Indeterminate loading indicator. Announced to screen readers unless `decorative`. */
export function Spinner({
  className,
  label = 'Loading',
  decorative = false,
}: {
  className?: string;
  label?: string;
  decorative?: boolean;
}) {
  return (
    <LoaderCircle
      role={decorative ? undefined : 'status'}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative || undefined}
      className={cn('size-4 animate-spin text-current', className)}
    />
  );
}
