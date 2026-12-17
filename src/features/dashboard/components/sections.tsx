'use client';

import {
  ArrowRight,
  Bell,
  ChevronRight,
  KeyRound,
  type LucideIcon,
  ScrollText,
  ShieldCheck,
  UserCheck,
  UserPen,
  UserPlus,
  Users,
  UserX,
} from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { DataState } from '@/components/shared/data-state';
import { EmptyState } from '@/components/shared/empty-state';
import { StatCard } from '@/components/shared/stat-card';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { routes } from '@/constants/routes';
import { auditActionLabel } from '@/features/audit-logs/audit-actions';
import { useListAuditLogsQuery } from '@/features/audit-logs/audit-logs.api';
import {
  useListNotificationsQuery,
  useUnreadNotificationCountQuery,
} from '@/features/notifications/notifications.api';
import { useListUsersQuery } from '@/features/users/users.api';
import { usePermissions } from '@/hooks/use-auth';
import { formatNumber, formatRelative } from '@/lib/format';
import { cn } from '@/lib/utils';

/** A titled dashboard card with an optional "view all" link. */
export function DashboardSection({
  title,
  description,
  href,
  linkLabel = 'View all',
  children,
  className,
}: {
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn('gap-4', className)}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
        {href && (
          <CardAction>
            <Button asChild variant="ghost" size="sm" className="-mr-2 text-primary">
              <Link href={href}>
                {linkLabel}
                <ArrowRight />
              </Link>
            </Button>
          </CardAction>
        )}
      </CardHeader>
      <CardContent className="min-w-0">{children}</CardContent>
    </Card>
  );
}

const STAT_QUERY = { pageSize: 1 } as const;

/** Total / active / inactive users, from the list endpoint's totals (needs users:read). */
export function UserStats() {
  const total = useListUsersQuery(STAT_QUERY);
  const active = useListUsersQuery({ ...STAT_QUERY, status: 'ACTIVE' });
  const inactive = useListUsersQuery({ ...STAT_QUERY, status: 'INACTIVE' });
  const stats = [
    { label: 'Total users', icon: Users, query: total, description: 'All accounts' },
    { label: 'Active users', icon: UserCheck, query: active, description: 'Can sign in' },
    { label: 'Inactive users', icon: UserX, query: inactive, description: 'Deactivated accounts' },
  ];
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {stats.map(({ label, icon, query, description }) => (
        <StatCard
          key={label}
          label={label}
          icon={icon}
          value={query.data ? formatNumber(query.data.meta.totalItems) : '—'}
          loading={query.isLoading}
          href={routes.users}
          description={query.isError ? 'Couldn’t load' : description}
        />
      ))}
    </div>
  );
}

function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-4" role="status" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="space-y-1.5">
          <Skeleton className="h-4 w-2/5" />
          <Skeleton className="h-3 w-3/5" />
        </div>
      ))}
    </div>
  );
}

/** The latest audit events (needs audit:read). */
export function RecentActivity() {
  const { data, isLoading, error, refetch } = useListAuditLogsQuery({ pageSize: 6 });
  return (
    <DashboardSection
      title="Recent activity"
      description="Sign-ins and changes across the workspace."
      href={routes.auditLogs}
    >
      <DataState
        isLoading={isLoading}
        error={error}
        onRetry={refetch}
        isEmpty={data?.data.length === 0}
        loading={<ListSkeleton />}
        empty={<EmptyState icon={ScrollText} title="No activity yet" className="py-6" />}
      >
        <ol className="space-y-3.5">
          {data?.data.map((log) => (
            <li key={log.id} className="flex items-start justify-between gap-3 text-sm">
              <div className="min-w-0">
                <p className="truncate font-medium">{auditActionLabel(log.action)}</p>
                <p className="truncate text-[0.8125rem] text-muted-foreground">
                  {log.actor ? log.actor.name : 'System'}
                  {log.entityType ? ` · ${log.entityType}` : ''}
                </p>
              </div>
              <time dateTime={log.createdAt} className="shrink-0 text-xs text-muted-foreground">
                {formatRelative(log.createdAt)}
              </time>
            </li>
          ))}
        </ol>
      </DataState>
    </DashboardSection>
  );
}

/** The user's latest notifications and unread count. */
export function LatestNotifications() {
  const { data, isLoading, error, refetch } = useListNotificationsQuery({ pageSize: 5 });
  const unread = useUnreadNotificationCountQuery();
  return (
    <DashboardSection
      title="Notifications"
      description={unread.data ? `${formatNumber(unread.data)} unread` : 'You’re all caught up.'}
      href={routes.notifications}
    >
      <DataState
        isLoading={isLoading}
        error={error}
        onRetry={refetch}
        isEmpty={data?.data.length === 0}
        loading={<ListSkeleton rows={3} />}
        empty={<EmptyState icon={Bell} title="No notifications yet" className="py-6" />}
      >
        <ul className="space-y-3.5">
          {data?.data.map((n) => (
            <li key={n.id} className="flex items-start gap-3 text-sm">
              <span
                className={cn(
                  'mt-1.5 size-2 shrink-0 rounded-full',
                  n.readAt ? 'bg-border' : 'bg-primary',
                )}
                aria-hidden
              />
              <div className="min-w-0 flex-1">
                <p className={cn('truncate', !n.readAt && 'font-medium')}>
                  {n.title}
                  {!n.readAt && <span className="sr-only"> (unread)</span>}
                </p>
                <time dateTime={n.createdAt} className="text-xs text-muted-foreground">
                  {formatRelative(n.createdAt)}
                </time>
              </div>
            </li>
          ))}
        </ul>
      </DataState>
    </DashboardSection>
  );
}

interface QuickAction {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
  permission?: string;
}

/** Shortcuts; each one shows only when the user has the permission behind it. */
const QUICK_ACTIONS: QuickAction[] = [
  {
    title: 'Invite a user',
    description: 'Send an invitation link',
    href: routes.users,
    icon: UserPlus,
    permission: 'users:create',
  },
  {
    title: 'Manage roles',
    description: 'Decide who can do what',
    href: routes.roles,
    icon: ShieldCheck,
    permission: 'roles:read',
  },
  {
    title: 'Review the audit log',
    description: 'See recent changes',
    href: routes.auditLogs,
    icon: ScrollText,
    permission: 'audit:read',
  },
  {
    title: 'Update your profile',
    description: 'Name and photo',
    href: routes.profile,
    icon: UserPen,
  },
  {
    title: 'Security settings',
    description: 'Password and sessions',
    href: routes.settings,
    icon: KeyRound,
  },
];

export function QuickActions() {
  const { can } = usePermissions();
  const actions = QUICK_ACTIONS.filter((a) => !a.permission || can(a.permission));
  return (
    <DashboardSection title="Quick actions">
      <ul className="-mx-2 grid gap-0.5">
        {actions.map(({ title, description, href, icon: Icon }) => (
          <li key={title}>
            <Link
              href={href}
              className="group flex items-center gap-3 rounded-lg px-2 py-2 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/70"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary">
                <Icon className="size-4" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium">{title}</span>
                <span className="block truncate text-[0.8125rem] text-muted-foreground">
                  {description}
                </span>
              </span>
              <ChevronRight
                className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
          </li>
        ))}
      </ul>
    </DashboardSection>
  );
}
