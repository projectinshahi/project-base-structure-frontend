'use client';

import type { ReactNode } from 'react';
import { type PermissionCheck, usePermissions } from '@/hooks/use-auth';
import { AccessDenied } from './access-denied';

interface PermissionProps {
  /** One permission, or several. */
  permission: PermissionCheck;
  /** "all" (default): every listed permission; "any": at least one. */
  mode?: 'all' | 'any';
  children: ReactNode;
}

function useAllowed({ permission, mode = 'all' }: Omit<PermissionProps, 'children'>) {
  const { can, canAny } = usePermissions();
  return mode === 'any' ? canAny(permission) : can(permission);
}

/**
 * Renders its children only for users with the permission(s); otherwise `fallback` (nothing by
 * default). For buttons, links and sections: the backend still enforces the permission.
 *
 * @example <Can permission="users:create"><Button>Invite user</Button></Can>
 */
export function Can({
  fallback = null,
  children,
  ...check
}: PermissionProps & { fallback?: ReactNode }) {
  return useAllowed(check) ? children : fallback;
}

/** Page-level permission check: shows the 403 state instead of the page. */
export function RequirePermission({ children, ...check }: PermissionProps) {
  return useAllowed(check) ? children : <AccessDenied />;
}
