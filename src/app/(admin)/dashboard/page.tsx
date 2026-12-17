import type { Metadata } from 'next';
import { PageHeader } from '@/components/shared/page-header';
import { GettingStarted } from '@/features/dashboard/components/getting-started';

export const metadata: Metadata = { title: 'Dashboard' };

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard"
        description="This is where your project's overview goes. Until then, here is how to shape the starter."
      />
      <GettingStarted />
    </div>
  );
}
