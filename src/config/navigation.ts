import {
  Bell,
  Blocks,
  LayoutDashboard,
  ScrollText,
  Settings,
  ShieldCheck,
  Tags,
  UserRound,
  Users,
} from 'lucide-react';
import { routes } from '@/constants/routes';
import type { NavGroup, NavItem } from '@/types/navigation';

/**
 * Navigation for both layouts. Add an entry per page; `permission` hides it from users who
 * lack that permission (the backend still enforces every permission on its own).
 */
export const publicNavigation: readonly NavItem[] = [
  { title: 'Features', href: '/#features' },
  { title: 'How it works', href: '/#how-it-works' },
  { title: 'Support', href: '/#support' },
];

export const adminNavigation: readonly NavGroup[] = [
  {
    items: [
      { title: 'Dashboard', href: routes.dashboard, icon: LayoutDashboard, exact: true },
      { title: 'Notifications', href: routes.notifications, icon: Bell },
    ],
  },
  {
    title: 'Content',
    items: [
      // Sample module
      { title: 'Categories', href: routes.categories, icon: Tags, permission: 'categories:read' },
    ],
  },
  {
    title: 'Administration',
    items: [
      { title: 'Users', href: routes.users, icon: Users, permission: 'users:read' },
      { title: 'Roles', href: routes.roles, icon: ShieldCheck, permission: 'roles:read' },
      { title: 'Audit log', href: routes.auditLogs, icon: ScrollText, permission: 'audit:read' },
    ],
  },
  {
    title: 'Account',
    items: [
      { title: 'Profile', href: routes.profile, icon: UserRound },
      { title: 'Settings', href: routes.settings, icon: Settings },
    ],
  },
  {
    title: 'Development',
    items: [{ title: 'Components', href: routes.showcase, icon: Blocks, devOnly: true }],
  },
];

/** Links in the header's account menu. */
export const userMenuLinks = [
  { title: 'Profile', href: routes.profile, icon: UserRound },
  { title: 'Settings', href: routes.settings, icon: Settings },
] as const;
