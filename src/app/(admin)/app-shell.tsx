'use client';

import type { ReactNode } from 'react';
import { toast } from 'sonner';
import { AdminShell } from '@/components/layouts/admin/admin-shell';
import { userMenuLinks } from '@/config/navigation';
import { NotificationBell } from '@/features/notifications/components/notification-bell';
import { useAuth, usePermissions } from '@/hooks/use-auth';
import { apiAssetUrl } from '@/lib/api/asset-url';
import { signOut } from '@/lib/auth/session';

/** The admin layout connected to the session: user menu, permissions, notifications, sign-out. */
export function AppShell({
  children,
  defaultCollapsed,
}: {
  children: ReactNode;
  defaultCollapsed: boolean;
}) {
  const { user } = useAuth();
  const { permissions } = usePermissions();
  return (
    <AdminShell
      defaultCollapsed={defaultCollapsed}
      permissions={permissions}
      {...(user
        ? { user: { name: user.name, email: user.email, avatarUrl: apiAssetUrl(user.avatarUrl) } }
        : {})}
      userLinks={userMenuLinks}
      onSignOut={() => {
        void signOut().then((revoked) => {
          if (!revoked) {
            toast.warning('Signed out on this device only', {
              description:
                'The server couldn’t be reached, so the session stays valid until it expires. Sign out again when you’re back online.',
            });
          }
        });
      }}
      notificationSlot={<NotificationBell />}
    >
      {children}
    </AdminShell>
  );
}
