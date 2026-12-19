import type { BreadcrumbItem, NavGroup, NavItem } from '@/types/navigation';

export interface NavFilter {
  /** The user's permissions; undefined = permission-gated items are hidden. */
  permissions?: ReadonlySet<string>;
  includeDevOnly: boolean;
}

export function canSee(item: NavItem, { permissions, includeDevOnly }: NavFilter): boolean {
  if (item.devOnly && !includeDevOnly) return false;
  if (item.permission === undefined) return true;
  const required = typeof item.permission === 'string' ? [item.permission] : item.permission;
  return required.every((p) => permissions?.has(p) === true);
}

/** Removes items the user may not see, then empty groups. */
export function filterNavigation(groups: readonly NavGroup[], filter: NavFilter): NavGroup[] {
  return groups
    .map((g) => ({ ...g, items: g.items.filter((item) => canSee(item, filter)) }))
    .filter((g) => g.items.length > 0);
}

export function isActive(pathname: string, item: Pick<NavItem, 'href' | 'exact'>): boolean {
  if (item.exact || item.href === '/') return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

const titleCase = (segment: string) =>
  decodeURIComponent(segment)
    .replace(/[-_]+/g, ' ')
    .replace(/^\w/, (c) => c.toUpperCase());

/**
 * Breadcrumbs from the URL: each segment uses its navigation title when one exists,
 * otherwise a readable version of the segment. The last crumb is the current page (no link).
 */
export function buildBreadcrumbs(pathname: string, groups: readonly NavGroup[]): BreadcrumbItem[] {
  const titles = new Map(groups.flatMap((g) => g.items.map((i) => [i.href, i.title] as const)));
  const segments = pathname.split('/').filter(Boolean);
  return segments.map((segment, index) => {
    const href = `/${segments.slice(0, index + 1).join('/')}`;
    const title = titles.get(href) ?? titleCase(segment);
    return index === segments.length - 1 ? { title } : { title, href };
  });
}

/**
 * A post-sign-in destination from `?next=`: only same-origin paths ("/users?page=2"), never
 * "//evil.example" or "https://…" (open-redirect protection). Anything else → `fallback`.
 */
export function safeNextPath(raw: string | null | undefined, fallback: string): string {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//') || raw.startsWith('/\\'))
    return fallback;
  try {
    const url = new URL(raw, 'http://local.invalid');
    // Checked again after normalization: "/x/..//evil.example" becomes "//evil.example".
    if (url.origin !== 'http://local.invalid' || url.pathname.startsWith('//')) return fallback;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}
