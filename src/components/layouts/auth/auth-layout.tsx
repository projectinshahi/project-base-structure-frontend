import type { ReactNode } from 'react';
import { Logo } from '@/components/shared/logo';
import { ThemeToggle } from '@/components/shared/theme-toggle';
import { features } from '@/config/features';
import { site } from '@/config/site';

/**
 * Sign-in / sign-up / password pages: a brand panel on wide screens and a focused form column.
 * Independent of the other layouts.
 */
export function AuthLayout({
  children,
  statement = 'Everything your team runs on, in one calm place.',
}: {
  children: ReactNode;
  /** Short line shown on the brand panel. */
  statement?: string;
}) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="relative hidden overflow-hidden border-r bg-primary-soft/70 lg:flex lg:flex-col lg:justify-between lg:p-10">
        <div
          className="absolute inset-0 bg-blueprint [mask-image:radial-gradient(ellipse_at_30%_40%,black,transparent_75%)]"
          aria-hidden
        />
        <Logo className="relative" />
        <div className="relative max-w-md space-y-4">
          <p className="font-display text-[2.5rem] leading-[1.05] font-semibold text-balance">
            {statement}
          </p>
          <p className="text-muted-foreground">{site.description}</p>
        </div>
        <p className="relative text-xs text-muted-foreground">
          © {new Date().getFullYear()} {site.companyName}
        </p>
      </aside>
      <div className="flex flex-col">
        <div className="flex items-center justify-between p-4 sm:p-6">
          <Logo className="lg:invisible" />
          {features.themeSwitcher && <ThemeToggle />}
        </div>
        <main id="main" className="flex flex-1 items-center justify-center px-4 pb-16 sm:px-6">
          <div className="w-full max-w-[24rem] animate-fade-up">{children}</div>
        </main>
      </div>
    </div>
  );
}
