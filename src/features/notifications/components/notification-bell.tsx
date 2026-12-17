'use client';

import Link from 'next/link';
import { useState } from 'react';
import { NotificationMenu } from '@/components/layouts/admin/notification-menu';
import { Button } from '@/components/ui/button';
import { routes } from '@/constants/routes';
import { toastApiError } from '@/lib/forms/server-errors';
import {
  useListNotificationsQuery,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
  useUnreadNotificationCountQuery,
} from '../notifications.api';

/** How often the unread count is refreshed while the tab is visible. */
const POLL_MS = 60_000;

/** The header bell, connected to the API: unread count (polled), latest items, mark as read. */
export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const count = useUnreadNotificationCountQuery(undefined, {
    pollingInterval: POLL_MS,
    skipPollingIfUnfocused: true,
  });
  const latest = useListNotificationsQuery({ pageSize: 8 }, { refetchOnMountOrArgChange: 30 });
  const [markRead] = useMarkNotificationReadMutation();
  const [markAll] = useMarkAllNotificationsReadMutation();

  return (
    <NotificationMenu
      notifications={(latest.data?.data ?? []).map((n) => ({
        id: n.id,
        title: n.title,
        ...(n.body ? { body: n.body } : {}),
        createdAt: n.createdAt,
        read: n.readAt !== null,
      }))}
      {...(count.data !== undefined ? { unreadCount: count.data } : {})}
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) void latest.refetch();
      }}
      onOpenNotification={(n) => {
        if (!n.read)
          void markRead({ id: n.id })
            .unwrap()
            .catch((e: unknown) => toastApiError(e));
      }}
      onMarkAllRead={() =>
        void markAll()
          .unwrap()
          .catch((e: unknown) => toastApiError(e))
      }
      footer={
        <Button asChild variant="ghost" size="sm" className="w-full" onClick={() => setOpen(false)}>
          <Link href={routes.notifications}>View all notifications</Link>
        </Button>
      }
    />
  );
}
