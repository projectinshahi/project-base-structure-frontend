'use client';

import { useRouter } from 'next/navigation';
import { type ReactNode, useEffect } from 'react';
import { routes } from '@/constants/routes';
import { useAuth } from '@/hooks/use-auth';
import { restoreSession } from '@/lib/auth/session';
import { safeNextPath } from '@/lib/navigation';
import { SessionLoading, SessionUnavailable } from './session-screens';

const currentPath = () => `${window.location.pathname}${window.location.search}`;

/**
 * Protects signed-in pages: restores the session on first load, shows a loader until it is
 * known, and sends anonymous visitors to the sign-in page with `?next=` so they come back here.
 * A backend outage shows a retry screen instead of signing the user out.
 * This only decides what to render; the backend authorizes every request on its own.
 */
export function AuthGuard({ children }: { children: ReactNode }) {
  const { status, endReason, unavailableMessage } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (status === 'idle') void restoreSession();
  }, [status]);

  useEffect(() => {
    if (status !== 'anonymous') return;
    router.replace(
      endReason === 'signed-out'
        ? routes.login
        : `${routes.login}?next=${encodeURIComponent(currentPath())}`,
    );
  }, [status, endReason, router]);

  if (status === 'authenticated') return children;
  if (status === 'unavailable') return <SessionUnavailable message={unavailableMessage} />;
  return <SessionLoading />;
}

/**
 * For sign-in, sign-up and forgot-password: signed-in users are sent on to `?next=` (same-origin
 * paths only) or the dashboard. While the backend is unreachable the page still renders.
 */
export function GuestGuard({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (status === 'idle') void restoreSession();
  }, [status]);

  useEffect(() => {
    if (status !== 'authenticated') return;
    const next = new URLSearchParams(window.location.search).get('next');
    router.replace(safeNextPath(next, routes.dashboard));
  }, [status, router]);

  if (status === 'anonymous' || status === 'unavailable') return children;
  return <SessionLoading />;
}
