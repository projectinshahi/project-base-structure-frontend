import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { SIDEBAR_COOKIE } from '@/constants/storage';
import { AdminPreview } from '@/features/showcase/components/admin-preview';

// *.dev.tsx: compiled only by `next dev` (see pageExtensions in next.config.ts).
export const metadata: Metadata = { title: 'Admin layout preview', robots: { index: false } };

export default async function Page({ params }: { params: Promise<{ section?: string[] }> }) {
  const { section } = await params;
  const collapsed = (await cookies()).get(SIDEBAR_COOKIE)?.value === 'true';
  return (
    <AdminPreview defaultCollapsed={collapsed} {...(section?.[0] ? { section: section[0] } : {})} />
  );
}
