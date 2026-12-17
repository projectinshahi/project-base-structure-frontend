import type { ReactNode } from 'react';

/** Title + one line of context at the top of each authentication page. */
export function AuthHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <h1 className="font-display text-[1.75rem] leading-9 font-semibold">{title}</h1>
      {children && <p className="text-muted-foreground">{children}</p>}
    </div>
  );
}
