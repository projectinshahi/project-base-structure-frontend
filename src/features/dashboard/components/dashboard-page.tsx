'use client';

import { Can } from '@/components/auth/can';
import { PageHeader } from '@/components/shared/page-header';
import { useAuth, usePermissions } from '@/hooks/use-auth';
import { LatestNotifications, QuickActions, RecentActivity, UserStats } from './sections';

function greeting(hour: number) {
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

/**
 * The signed-in home page. Every section is backed by a real endpoint and shown only when the
 * user's permissions allow that endpoint. Add a project's own sections here.
 */
export function DashboardPage() {
  const { user } = useAuth();
  const { can } = usePermissions();
  const firstName = user?.name.split(/\s+/)[0] ?? '';
  const audit = can('audit:read');
  return (
    <div className="space-y-8">
      <PageHeader
        title={`${greeting(new Date().getHours())}, ${firstName}`}
        description="Here’s what’s happening in your workspace."
      />
      <Can permission="users:read">
        <UserStats />
      </Can>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="grid content-start gap-6">
          {audit ? <RecentActivity /> : <LatestNotifications />}
        </div>
        <div className="grid content-start gap-6">
          <QuickActions />
          {audit && <LatestNotifications />}
        </div>
      </div>
    </div>
  );
}
