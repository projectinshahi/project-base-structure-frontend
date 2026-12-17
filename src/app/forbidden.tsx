import type { Metadata } from 'next';
import Link from 'next/link';
import { ErrorPage } from '@/components/layouts/error/error-page';
import { Button } from '@/components/ui/button';
import { routes } from '@/constants/routes';
import { site } from '@/config/site';

export const metadata: Metadata = { title: 'Access denied', robots: { index: false } };

/**
 * 403 UI, rendered with HTTP 403 when a server component calls `forbidden()` from next/navigation
 * (enabled by `experimental.authInterrupts`). The access token lives only in browser memory, so
 * server components can't see permissions today: client pages use <RequirePermission>, which shows
 * the same message inline (<AccessDenied>). Kept for server-side checks you add later.
 */
export default function Forbidden() {
  return (
    <ErrorPage
      code="403"
      title="You don’t have access to this page"
      description="Your account doesn’t include the permission this page needs. Ask an administrator for access if you need it."
      actions={
        <>
          <Button asChild>
            <Link href={routes.dashboard}>Back to dashboard</Link>
          </Button>
          <Button asChild variant="outline">
            <a href={`mailto:${site.supportEmail}`}>Contact support</a>
          </Button>
        </>
      }
    />
  );
}
