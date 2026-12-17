import type { Schema } from '@/lib/api/types';

/** Test data shaped exactly like the backend's OpenAPI schemas (tests only). */

export const ALL_PERMISSIONS = [
  'users:read',
  'users:create',
  'users:update',
  'users:update-status',
  'users:assign-roles',
  'users:reset-password',
  'roles:read',
  'roles:create',
  'roles:update',
  'roles:delete',
  'audit:read',
  'files:upload',
] as const;

export function currentUser(overrides: Partial<Schema<'CurrentUser'>> = {}): Schema<'CurrentUser'> {
  return {
    id: '0193c1d2-7a5e-7c3b-9f00-000000000001',
    email: 'maria@example.com',
    name: 'Maria Lindqvist',
    status: 'ACTIVE',
    emailVerified: true,
    emailVerifiedAt: '2026-11-02T09:00:00.000Z',
    avatarUrl: null,
    roles: ['admin'],
    permissions: [...ALL_PERMISSIONS],
    ...overrides,
  };
}

export function authToken(
  accessToken = 'access-1',
  user: Schema<'CurrentUser'> = currentUser(),
): Schema<'AuthToken'> {
  return { accessToken, tokenType: 'Bearer', expiresIn: 900, user };
}

export function adminUser(index: number, overrides: Partial<Schema<'User'>> = {}): Schema<'User'> {
  const id = `0193c1d2-7a5e-7c3b-9f00-${(100 + index).toString().padStart(12, '0')}`;
  return {
    id,
    email: `person${index.toString()}@example.com`,
    name: `Person ${index.toString()}`,
    status: 'ACTIVE',
    emailVerified: true,
    emailVerifiedAt: '2026-11-02T09:00:00.000Z',
    lastLoginAt: null,
    avatarUrl: null,
    roles: [{ id: '0193c1d2-7a5e-7c3b-9f00-0000000000a1', name: 'user' }],
    createdAt: '2026-11-01T09:00:00.000Z',
    updatedAt: '2026-11-01T09:00:00.000Z',
    ...overrides,
  };
}

export const ok = <T>(data: T) => ({ success: true as const, data });

export const page = <T>(data: T[], totalItems = data.length, pageSize = 20) => ({
  success: true as const,
  data,
  meta: {
    page: 1,
    pageSize,
    totalItems,
    totalPages: Math.max(1, Math.ceil(totalItems / pageSize)),
  },
});

export const fail = (
  code: string,
  message: string,
  details?: { field?: string; message: string }[],
) => ({
  success: false as const,
  error: { code, message, ...(details ? { details } : {}) },
  requestId: 'req-test-1',
});
