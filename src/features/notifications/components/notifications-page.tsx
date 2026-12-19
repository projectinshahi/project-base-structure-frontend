'use client';

import { Bell, CheckCheck } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { DataState } from '@/components/shared/data-state';
import { EmptyState } from '@/components/shared/empty-state';
import { PageHeader } from '@/components/shared/page-header';
import { Pagination, useClampedPage } from '@/components/shared/pagination';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatDateTime, formatRelative } from '@/lib/format';
import { toastApiError } from '@/lib/forms/server-errors';
import { cn } from '@/lib/utils';
import {
  useListNotificationsQuery,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
  useUnreadNotificationCountQuery,
} from '../notifications.api';

const PAGE_SIZE = 20;

export function NotificationsPage() {
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [page, setPage] = useState(1);
  const list = useListNotificationsQuery({
    page,
    pageSize: PAGE_SIZE,
    ...(filter === 'unread' ? { unread: 'true' } : {}),
  });
  useClampedPage(
    page,
    PAGE_SIZE,
    list.isFetching ? undefined : list.data?.meta.totalItems,
    setPage,
  );
  const unread = useUnreadNotificationCountQuery();
  const [markRead] = useMarkNotificationReadMutation();
  const [markAll, markAllState] = useMarkAllNotificationsReadMutation();
  const items = list.data?.data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        description="Updates about your account and the things you work on."
        actions={
          <Button
            variant="outline"
            disabled={!unread.data}
            loading={markAllState.isLoading}
            onClick={() =>
              void markAll()
                .unwrap()
                .then(
                  (updated) => toast.success(`Marked ${updated.toString()} as read`),
                  (e: unknown) => toastApiError(e),
                )
            }
          >
            <CheckCheck />
            Mark all as read
          </Button>
        }
      />
      <Tabs
        value={filter}
        onValueChange={(v) => {
          setFilter(v as typeof filter);
          setPage(1);
        }}
      >
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="unread">
            Unread{unread.data ? ` (${unread.data.toString()})` : ''}
          </TabsTrigger>
        </TabsList>
      </Tabs>
      <Card className="gap-0 overflow-hidden py-0">
        <DataState
          isLoading={list.isLoading}
          error={list.error}
          onRetry={list.refetch}
          isEmpty={items.length === 0}
          loading={
            <div className="divide-y" role="status" aria-label="Loading notifications">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="space-y-2 p-4">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-3 w-2/3" />
                </div>
              ))}
            </div>
          }
          empty={
            <EmptyState
              icon={Bell}
              title={filter === 'unread' ? 'No unread notifications' : 'No notifications yet'}
              description={
                filter === 'unread' ? 'You’re all caught up.' : 'Updates will show up here.'
              }
            />
          }
        >
          <ul className={cn('divide-y', list.isFetching && 'opacity-60 transition-opacity')}>
            {items.map((n) => {
              const isUnread = n.readAt === null;
              return (
                <li key={n.id} className="flex gap-3 p-4 sm:items-center">
                  <span
                    className={cn(
                      'mt-1.5 size-2 shrink-0 rounded-full sm:mt-0',
                      isUnread ? 'bg-primary' : 'bg-transparent',
                    )}
                    aria-hidden
                  />
                  <div className="min-w-0 flex-1">
                    <p className={cn('text-sm', isUnread && 'font-medium')}>
                      {n.title}
                      {isUnread && <span className="sr-only"> (unread)</span>}
                    </p>
                    {n.body && <p className="text-[0.8125rem] text-muted-foreground">{n.body}</p>}
                    <time
                      dateTime={n.createdAt}
                      title={formatDateTime(n.createdAt)}
                      className="text-xs text-muted-foreground"
                    >
                      {formatRelative(n.createdAt)}
                    </time>
                  </div>
                  {isUnread && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        void markRead({ id: n.id })
                          .unwrap()
                          .catch((e: unknown) => toastApiError(e))
                      }
                    >
                      Mark as read
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        </DataState>
      </Card>
      {list.data && list.data.meta.totalPages > 1 && (
        <Pagination
          page={page}
          pageSize={PAGE_SIZE}
          total={list.data.meta.totalItems}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
