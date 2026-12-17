import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** A titled block of the showcase page. */
export function ShowcaseSection({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24 space-y-5">
      <div className="space-y-1 border-b pb-3">
        <h2 id={`${id}-title`} className="font-display text-xl font-semibold">
          {title}
        </h2>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {children}
    </section>
  );
}

/** One component state, labelled with the state's name. */
export function Specimen({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('min-w-0 rounded-xl border bg-card p-4 shadow-xs', className)}>
      <p className="mb-3 font-mono text-[0.6875rem] tracking-wider text-muted-foreground uppercase">
        {label}
      </p>
      {children}
    </div>
  );
}
