'use client';

import { useMemo } from 'react';
import { useAppSelector } from '@/store/hooks';

/** The session as the UI sees it: status, user and why the last session ended. */
export function useAuth() {
  return useAppSelector((state) => state.auth);
}

export type PermissionCheck = string | readonly string[];

const asList = (check: PermissionCheck) => (typeof check === 'string' ? [check] : check);

/**
 * Permission checks for showing or hiding UI. They only decide what to render: the backend
 * enforces every permission again on each request.
 *
 * @example const { can } = usePermissions(); can('users:create'); can(['roles:read', 'roles:update']);
 */
export function usePermissions() {
  const user = useAppSelector((state) => state.auth.user);
  return useMemo(() => {
    const permissions: ReadonlySet<string> = new Set(user?.permissions ?? []);
    return {
      permissions,
      /** Holds every listed permission. */
      can: (check: PermissionCheck) => asList(check).every((p) => permissions.has(p)),
      /** Holds at least one of the listed permissions. */
      canAny: (check: PermissionCheck) => asList(check).some((p) => permissions.has(p)),
    };
  }, [user]);
}
