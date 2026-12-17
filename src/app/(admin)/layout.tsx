import { cookies } from 'next/headers';
import type { ReactNode } from 'react';
import { AdminShell } from '@/components/layouts/admin/admin-shell';
import { SIDEBAR_COOKIE } from '@/constants/storage';

// Phase 6 adds the session (user, permissions, sign-out) and the route guard here.
export default async function Layout({ children }: { children: ReactNode }) {
  const collapsed = (await cookies()).get(SIDEBAR_COOKIE)?.value === 'true';
  return <AdminShell defaultCollapsed={collapsed}>{children}</AdminShell>;
}
