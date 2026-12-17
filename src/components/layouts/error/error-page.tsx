import type { ReactNode } from 'react';
import { Logo } from '@/components/shared/logo';
import { cn } from '@/lib/utils';

/** Full-page status screen for 404 / 403 / 500: code, explanation and the way forward. */
export function ErrorPage({
  code,
  title,
  description,
  actions,
  details,
  className,
}: {
  code: string;
  title: string;
  description: ReactNode;
  actions?: ReactNode;
  /** Small print, e.g. an error reference for support. */
  details?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('relative flex min-h-dvh flex-col overflow-hidden', className)}>
      <div
        className="absolute inset-0 bg-blueprint [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]"
        aria-hidden
      />
      <div className="relative p-4 sm:p-6">
        <Logo />
      </div>
      <main id="main" className="relative flex flex-1 items-center justify-center px-4 pb-24">
        <div className="max-w-md animate-fade-up text-center">
          <p
            className="font-display text-[5.5rem] leading-none font-semibold tracking-tight text-primary sm:text-[7rem]"
            aria-hidden
          >
            {code}
          </p>
          <h1 className="mt-4 font-display text-2xl font-semibold sm:text-3xl">{title}</h1>
          <div className="mt-3 text-muted-foreground">{description}</div>
          {actions && (
            <div className="mt-8 flex flex-wrap items-center justify-center gap-2">{actions}</div>
          )}
          {details && <div className="mt-6 text-xs text-muted-foreground">{details}</div>}
        </div>
      </main>
    </div>
  );
}
