'use client';

import { Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import {
  type CSSProperties,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Logo } from '@/components/shared/logo';
import { ThemeToggle } from '@/components/shared/theme-toggle';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { features } from '@/config/features';
import { adminNavigation } from '@/config/navigation';
import { routes } from '@/constants/routes';
import { SIDEBAR_COOKIE } from '@/constants/storage';
import { filterNavigation } from '@/lib/navigation';
import { cn } from '@/lib/utils';
import type { NavGroup } from '@/types/navigation';
import { AdminBreadcrumbs } from './admin-breadcrumbs';
import { type MenuNotification, NotificationMenu } from './notification-menu';
import { SidebarNav } from './sidebar-nav';
import { type MenuUser, UserMenu, type UserMenuLink } from './user-menu';

export interface AdminShellProps {
  children: ReactNode;
  navigation?: readonly NavGroup[];
  /** The signed-in user's permissions; permission-gated navigation is hidden without them. */
  permissions?: ReadonlySet<string>;
  user?: MenuUser;
  userLinks?: readonly UserMenuLink[];
  onSignOut?: () => void;
  notifications?: readonly MenuNotification[];
  onMarkAllNotificationsRead?: () => void;
  /** Your own notification control (e.g. one connected to the API); replaces `notifications`. */
  notificationSlot?: ReactNode;
  /** Initial collapsed state (read from the cookie by the server layout, so there is no flash). */
  defaultCollapsed?: boolean;
  /** Extra header content (e.g. a global search). */
  headerSlot?: ReactNode;
}

/**
 * Admin dashboard layout: collapsible sidebar (Ctrl/⌘+B), mobile drawer, header with breadcrumbs,
 * notifications, theme switcher and user menu. Independent of the public and auth layouts.
 */
export function AdminShell({
  children,
  navigation = adminNavigation,
  permissions,
  user,
  userLinks,
  onSignOut,
  notifications,
  onMarkAllNotificationsRead,
  notificationSlot,
  defaultCollapsed = false,
  headerSlot,
}: AdminShellProps) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const [mobileOpen, setMobileOpen] = useState(false);
  const groups = useMemo(
    () =>
      filterNavigation(navigation, {
        includeDevOnly: features.showcase,
        ...(permissions ? { permissions } : {}),
      }),
    [navigation, permissions],
  );

  const toggle = useCallback(() => {
    setCollapsed((c) => {
      document.cookie = `${SIDEBAR_COOKIE}=${String(!c)}; path=/; max-age=31536000; samesite=lax`;
      return !c;
    });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'b' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        toggle();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggle]);

  return (
    <div
      className="min-h-dvh bg-background lg:flex"
      style={
        {
          '--sidebar-current': collapsed
            ? 'var(--sidebar-width-collapsed)'
            : 'var(--sidebar-width)',
        } as CSSProperties
      }
    >
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-primary px-3 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>

      {/* Desktop sidebar */}
      <aside
        className="sticky top-0 z-30 hidden h-dvh w-(--sidebar-current) shrink-0 flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-200 ease-out lg:flex"
        data-collapsed={collapsed || undefined}
      >
        <div
          className={cn(
            'flex h-(--header-height) shrink-0 items-center px-4',
            collapsed && 'justify-center px-0',
          )}
        >
          <Logo href={routes.dashboard} showName={!collapsed} />
        </div>
        <ScrollArea className="flex-1">
          <div className={cn('px-3 py-3', collapsed && 'px-2.5')}>
            <SidebarNav groups={groups} collapsed={collapsed} />
          </div>
        </ScrollArea>
        <div
          className={cn(
            'border-t border-sidebar-border p-3',
            collapsed && 'flex justify-center px-0',
          )}
        >
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size={collapsed ? 'icon-sm' : 'sm'}
                onClick={toggle}
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                aria-expanded={!collapsed}
                className={cn('text-muted-foreground', !collapsed && 'w-full justify-start')}
              >
                {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
                {!collapsed && 'Collapse'}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">
              {collapsed ? 'Expand' : 'Collapse'}{' '}
              <kbd className="ml-1 font-mono text-[0.6875rem] opacity-70">⌘B</kbd>
            </TooltipContent>
          </Tooltip>
        </div>
      </aside>

      {/* Mobile drawer */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-[min(18rem,85vw)] gap-0 bg-sidebar p-0">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SheetDescription className="sr-only">Main navigation</SheetDescription>
          <div className="flex h-(--header-height) items-center border-b px-4">
            <Logo href={routes.dashboard} />
          </div>
          <div className="overflow-y-auto px-3 py-3">
            <SidebarNav groups={groups} onNavigate={() => setMobileOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>

      <div className="flex min-h-dvh min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-(--header-height) shrink-0 items-center gap-2 border-b bg-background/80 px-3 backdrop-blur-md supports-[backdrop-filter]:bg-background/65 sm:px-5">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
          >
            <Menu />
          </Button>
          <div className="min-w-0 flex-1">
            <AdminBreadcrumbs groups={groups} />
          </div>
          {headerSlot}
          <div className="flex items-center gap-0.5">
            {features.notifications && notificationSlot}
            {features.notifications && !notificationSlot && notifications && (
              <NotificationMenu
                notifications={notifications}
                {...(onMarkAllNotificationsRead
                  ? { onMarkAllRead: onMarkAllNotificationsRead }
                  : {})}
              />
            )}
            {features.themeSwitcher && <ThemeToggle />}
            {user && (
              <div className="ml-1.5">
                <UserMenu
                  user={user}
                  {...(userLinks ? { links: userLinks } : {})}
                  {...(onSignOut ? { onSignOut } : {})}
                />
              </div>
            )}
          </div>
        </header>
        <main
          id="main"
          className="mx-auto w-full max-w-(--content-max-width) flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
