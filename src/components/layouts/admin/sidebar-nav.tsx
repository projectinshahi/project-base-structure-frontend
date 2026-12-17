'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { isActive } from '@/lib/navigation';
import { cn } from '@/lib/utils';
import type { NavGroup } from '@/types/navigation';

/** Navigation groups for the sidebar and the mobile drawer. */
export function SidebarNav({
  groups,
  collapsed = false,
  onNavigate,
}: {
  groups: readonly NavGroup[];
  /** Icons only, with tooltips. */
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="grid gap-5">
      {groups.map((group, index) => (
        <div key={group.title ?? index} className="grid gap-0.5">
          {group.title &&
            (collapsed ? (
              <div className="mx-3 mb-1 h-px bg-sidebar-border" aria-hidden />
            ) : (
              <p className="px-3 pb-1.5 text-[0.6875rem] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                {group.title}
              </p>
            ))}
          {group.items.map((item) => {
            const active = isActive(pathname, item);
            const Icon = item.icon;
            const link = (
              <Link
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'group/nav relative flex h-9 items-center gap-3 rounded-md px-3 text-sm font-medium text-sidebar-foreground transition-colors outline-none',
                  'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-ring/70',
                  active && 'bg-primary-soft text-primary hover:bg-primary-soft hover:text-primary',
                  collapsed && 'justify-center px-0',
                )}
              >
                {active && (
                  <span
                    className="absolute top-1.5 bottom-1.5 -left-3 w-[3px] rounded-r-full bg-primary"
                    aria-hidden
                  />
                )}
                {Icon && <Icon className="size-[1.125rem] shrink-0" aria-hidden />}
                <span className={cn('truncate', collapsed && 'sr-only')}>{item.title}</span>
                {item.badge !== undefined && !collapsed && (
                  <span className="ml-auto rounded-full bg-signal px-1.5 py-px text-[0.6875rem] leading-4 font-semibold text-signal-foreground tabular">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
            return collapsed ? (
              <Tooltip key={item.href}>
                <TooltipTrigger asChild>{link}</TooltipTrigger>
                <TooltipContent side="right">{item.title}</TooltipContent>
              </Tooltip>
            ) : (
              <div key={item.href}>{link}</div>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
