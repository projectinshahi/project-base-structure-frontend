'use client';

import { Bell, BellOff } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { formatRelative } from '@/lib/format';
import { cn } from '@/lib/utils';

export interface MenuNotification {
  id: string;
  title: string;
  body?: string;
  createdAt: string | Date;
  read: boolean;
}

/** Bell with unread count and the latest notifications (data comes from the caller). */
export function NotificationMenu({
  notifications,
  unreadCount,
  onMarkAllRead,
  onOpenNotification,
  open,
  onOpenChange,
  footer,
}: {
  notifications: readonly MenuNotification[];
  /** Total unread on the server; defaults to the unread items in `notifications`. */
  unreadCount?: number;
  onMarkAllRead?: () => void;
  onOpenNotification?: (notification: MenuNotification) => void;
  /** Controlled open state (optional). */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** E.g. a "View all" link. */
  footer?: ReactNode;
}) {
  const unread = unreadCount ?? notifications.filter((n) => !n.read).length;
  return (
    <Popover {...(open !== undefined ? { open } : {})} {...(onOpenChange ? { onOpenChange } : {})}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label={unread ? `Notifications, ${unread.toString()} unread` : 'Notifications'}
        >
          <Bell />
          {unread > 0 && (
            <span
              className="absolute top-1.5 right-1.5 size-2 rounded-full bg-signal ring-2 ring-background"
              aria-hidden
            />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[min(22rem,calc(100vw-2rem))] p-0">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <p className="text-sm font-semibold">Notifications</p>
          {unread > 0 && onMarkAllRead && (
            <Button variant="link" size="xs" onClick={onMarkAllRead}>
              Mark all as read
            </Button>
          )}
        </div>
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-4 py-10 text-sm text-muted-foreground">
            <BellOff className="size-5" aria-hidden />
            You’re all caught up.
          </div>
        ) : (
          <ScrollArea className="max-h-80">
            <ul className="divide-y">
              {notifications.map((n) => (
                <li key={n.id}>
                  <button
                    type="button"
                    onClick={() => onOpenNotification?.(n)}
                    className="flex w-full gap-3 px-4 py-3 text-left outline-none hover:bg-accent focus-visible:bg-accent"
                  >
                    <span
                      className={cn(
                        'mt-1.5 size-2 shrink-0 rounded-full',
                        n.read ? 'bg-transparent' : 'bg-primary',
                      )}
                      aria-hidden
                    />
                    <span className="min-w-0 flex-1">
                      <span className={cn('block text-sm', !n.read && 'font-medium')}>
                        {n.title}
                        {!n.read && <span className="sr-only"> (unread)</span>}
                      </span>
                      {n.body && (
                        <span className="line-clamp-2 block text-[0.8125rem] text-muted-foreground">
                          {n.body}
                        </span>
                      )}
                      <span className="mt-1 block text-xs text-muted-foreground">
                        {formatRelative(n.createdAt)}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </ScrollArea>
        )}
        {footer && <div className="border-t px-2 py-1.5">{footer}</div>}
      </PopoverContent>
    </Popover>
  );
}
