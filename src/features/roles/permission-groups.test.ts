import { describe, expect, it } from 'vitest';
import { groupPermissions } from './permission-groups';

describe('groupPermissions', () => {
  it('groups by resource with readable labels, keeping API order', () => {
    const groups = groupPermissions([
      { id: '1', key: 'users:read', description: 'View users' },
      { id: '2', key: 'roles:update', description: null },
      { id: '3', key: 'users:update-status', description: null },
      { id: '4', key: 'invoices:approve', description: null },
    ]);
    expect(groups.map((g) => g.label)).toEqual(['Users', 'Roles & permissions', 'Invoices']);
    expect(groups[0]?.permissions.map((p) => p.action)).toEqual(['Read', 'Update status']);
  });
});
