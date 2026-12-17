'use client';

import {
  Boxes,
  CreditCard,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  ShoppingCart,
  User,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { AdminShell } from '@/components/layouts/admin/admin-shell';
import type { MenuNotification } from '@/components/layouts/admin/notification-menu';
import { PageHeader } from '@/components/shared/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card';
import { routes } from '@/constants/routes';
import { formatCurrency, formatNumber } from '@/lib/format';
import type { NavGroup } from '@/types/navigation';
import { MembersTableDemo } from './members-table-demo';

const base = routes.showcaseAdmin;

/** Sample navigation: "Roles" needs a permission the sample user lacks, so it is hidden. */
const navigation: NavGroup[] = [
  { items: [{ title: 'Overview', href: base, icon: LayoutDashboard, exact: true }] },
  {
    title: 'Sales',
    items: [
      { title: 'Orders', href: `${base}/orders`, icon: ShoppingCart, badge: 12 },
      { title: 'Billing', href: `${base}/billing`, icon: CreditCard },
      { title: 'Products', href: `${base}/products`, icon: Boxes },
    ],
  },
  {
    title: 'Administration',
    items: [
      { title: 'Members', href: `${base}/members`, icon: Users, permission: 'users:read' },
      { title: 'Roles', href: `${base}/roles`, icon: ShieldCheck, permission: 'roles:update' },
      { title: 'Settings', href: `${base}/settings`, icon: Settings },
    ],
  },
];

const permissions = new Set(['users:read']);

const initialNotifications: MenuNotification[] = [
  {
    id: 'n1',
    title: 'Invoice INV-2041 was paid',
    body: 'Acme Ltd paid $12,480.50.',
    createdAt: new Date(Date.now() - 4 * 60_000),
    read: false,
  },
  {
    id: 'n2',
    title: 'Jonas Berg joined the workspace',
    createdAt: new Date(Date.now() - 3 * 3_600_000),
    read: false,
  },
  {
    id: 'n3',
    title: 'Weekly export is ready',
    body: 'members-2026-12.csv',
    createdAt: new Date(Date.now() - 26 * 3_600_000),
    read: true,
  },
];

const STATS = [
  { label: 'Revenue this month', value: formatCurrency(84210), change: '+12.4%' },
  { label: 'Open orders', value: formatNumber(128), change: '+8' },
  { label: 'Active members', value: formatNumber(64), change: '+3' },
];

/** The admin layout with sample data, for reviewing the shell without a backend. */
export function AdminPreview({
  section,
  defaultCollapsed,
}: {
  section?: string;
  defaultCollapsed: boolean;
}) {
  const [notifications, setNotifications] = useState(initialNotifications);
  const title =
    navigation
      .flatMap((g) => g.items)
      .find((i) => i.href === `${base}${section ? `/${section}` : ''}`)?.title ?? 'Overview';

  return (
    <AdminShell
      navigation={navigation}
      permissions={permissions}
      defaultCollapsed={defaultCollapsed}
      user={{ name: 'Maria Lindqvist', email: 'maria@example.com' }}
      userLinks={[{ title: 'Profile', href: `${base}/settings`, icon: User }]}
      onSignOut={() => toast.info('This is a layout preview with sample data.')}
      notifications={notifications}
      onMarkAllNotificationsRead={() =>
        setNotifications((n) => n.map((x) => ({ ...x, read: true })))
      }
    >
      <div className="space-y-8">
        <PageHeader
          title={title}
          description="Layout preview with sample data. Collapse the sidebar with the button or Ctrl/⌘+B."
          actions={<Button onClick={() => toast.success('Order created')}>New order</Button>}
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {STATS.map((s) => (
            <Card key={s.label} className="gap-2">
              <CardHeader>
                <CardDescription>{s.label}</CardDescription>
              </CardHeader>
              <CardContent className="flex items-baseline justify-between gap-3">
                <p className="font-display text-2xl font-semibold tabular">{s.value}</p>
                <Badge variant="success">{s.change}</Badge>
              </CardContent>
            </Card>
          ))}
        </div>
        <MembersTableDemo />
      </div>
    </AdminShell>
  );
}
