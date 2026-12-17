import { ShieldX } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { routes } from '@/constants/routes';
import { cn } from '@/lib/utils';

/**
 * 403 inside the app layout (navigation stays available). Pages behind a permission render it
 * through `RequirePermission`; it is also the state for an API answer of 403.
 */
export function AccessDenied({
  title = 'You don’t have access to this page',
  description = 'Your account doesn’t include the permission this page needs. Ask an administrator for access if you need it.',
  className,
}: {
  title?: string;
  description?: string;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center px-6 py-16 text-center sm:py-24',
        className,
      )}
    >
      <p className="font-display text-6xl leading-none font-semibold text-primary" aria-hidden>
        403
      </p>
      <div className="mt-5 mb-3 grid size-10 place-items-center rounded-xl bg-primary-soft text-primary">
        <ShieldX className="size-5" aria-hidden />
      </div>
      <h1 className="font-display text-xl font-semibold">{title}</h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">{description}</p>
      <Button asChild variant="outline" className="mt-6">
        <Link href={routes.dashboard}>Back to dashboard</Link>
      </Button>
    </div>
  );
}
