import { cookies } from 'next/headers';
import type { ReactNode } from 'react';
import { AuthGuard } from '@/components/auth/auth-guard';
import { SIDEBAR_COOKIE } from '@/constants/storage';
import { AppShell } from './app-shell';

/** The signed-in area: every page here needs a session (restored on load by AuthGuard). */
export default async function Layout({ children }: { children: ReactNode }) {
  const collapsed = (await cookies()).get(SIDEBAR_COOKIE)?.value === 'true';
  return (
    <AuthGuard>
      <AppShell defaultCollapsed={collapsed}>{children}</AppShell>
    </AuthGuard>
  );
}
