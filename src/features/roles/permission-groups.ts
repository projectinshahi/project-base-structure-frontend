import type { Permission } from './roles.api';

/** Friendlier names for permission resources; anything else is title-cased. Extend per project. */
const RESOURCE_LABELS: Record<string, string> = {
  users: 'Users',
  roles: 'Roles & permissions',
  files: 'Files',
  audit: 'Audit log',
};

export interface PermissionGroup {
  resource: string;
  label: string;
  permissions: (Permission & { action: string })[];
}

const humanize = (text: string) =>
  text.replace(/[-_]+/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

/** "users:update-status" → resource "users", action "Update status". Groups keep API order. */
export function groupPermissions(permissions: readonly Permission[]): PermissionGroup[] {
  const groups = new Map<string, PermissionGroup>();
  for (const permission of permissions) {
    const [resource = permission.key, action = ''] = permission.key.split(':');
    let group = groups.get(resource);
    if (!group) {
      group = { resource, label: RESOURCE_LABELS[resource] ?? humanize(resource), permissions: [] };
      groups.set(resource, group);
    }
    group.permissions.push({ ...permission, action: humanize(action || resource) });
  }
  return [...groups.values()];
}
