import type { LucideIcon } from 'lucide-react';

export interface NavItem {
  title: string;
  href: string;
  icon?: LucideIcon;
  /** Shown only when the user holds this permission (or all of them, for an array). */
  permission?: string | readonly string[];
  /** Small counter or label next to the title. */
  badge?: string | number;
  /** Only matches its exact path (e.g. a dashboard at the root of a section). */
  exact?: boolean;
  /** Hidden in production builds (developer tools). */
  devOnly?: boolean;
}

export interface NavGroup {
  /** Optional section label in the sidebar. */
  title?: string;
  items: readonly NavItem[];
}

export interface BreadcrumbItem {
  title: string;
  href?: string;
}
