import type { ReactNode } from 'react';
import { publicNavigation } from '@/config/navigation';
import { routes } from '@/constants/routes';
import type { NavItem } from '@/types/navigation';
import { PublicFooter } from './public-footer';
import { PublicHeader } from './public-header';

/**
 * Public website layout (marketing pages, legal pages, …). Independent of the admin and auth
 * layouts: a project without an admin area keeps only this one.
 */
export function PublicLayout({
  children,
  navigation = publicNavigation,
  cta = { title: 'Open dashboard', href: routes.dashboard },
}: {
  children: ReactNode;
  navigation?: readonly NavItem[];
  /** Primary header action; pass `null` to hide it. */
  cta?: NavItem | null;
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-primary px-3 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <PublicHeader navigation={navigation} {...(cta ? { cta } : {})} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <PublicFooter navigation={navigation} />
    </div>
  );
}
