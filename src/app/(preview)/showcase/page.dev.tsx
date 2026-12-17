import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { AdminShell } from '@/components/layouts/admin/admin-shell';
import { SIDEBAR_COOKIE } from '@/constants/storage';
import { ShowcasePage } from '@/features/showcase/components/showcase-page';

// *.dev.tsx: compiled only by `next dev` (see pageExtensions in next.config.ts). Outside the
// signed-in area on purpose: the showcase works without a backend.
export const metadata: Metadata = { title: 'Components', robots: { index: false } };

export default async function Page() {
  const collapsed = (await cookies()).get(SIDEBAR_COOKIE)?.value === 'true';
  return (
    <AdminShell defaultCollapsed={collapsed}>
      <ShowcasePage />
    </AdminShell>
  );
}
