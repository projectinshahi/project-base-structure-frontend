import { Blocks, LayoutDashboard } from 'lucide-react';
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
    items: [{ title: 'Dashboard', href: routes.dashboard, icon: LayoutDashboard, exact: true }],
  },
  {
    title: 'Development',
    items: [{ title: 'Components', href: routes.showcase, icon: Blocks, devOnly: true }],
  },
];
