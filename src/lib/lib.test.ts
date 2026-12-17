import { AxiosError, AxiosHeaders } from 'axios';
import { describe, expect, it } from 'vitest';
import { parseEnv } from '@/config/env';
import { normalizeApiError } from './api/errors';
import { validateFiles } from './files';
import { formatCurrency, formatFileSize, formatRelative, initials } from './format';
import { buildBreadcrumbs, filterNavigation, isActive } from './navigation';

describe('parseEnv', () => {
  it('applies defaults for missing or empty values', () => {
    expect(parseEnv({ NEXT_PUBLIC_API_BASE_URL: ' ' })).toEqual({
      NEXT_PUBLIC_APP_URL: 'http://localhost:3000',
      NEXT_PUBLIC_API_BASE_URL: '/api/v1',
      NEXT_PUBLIC_REGISTRATION_ENABLED: true,
    });
  });
  it('accepts an absolute API URL and rejects anything else', () => {
    expect(
      parseEnv({ NEXT_PUBLIC_API_BASE_URL: 'https://api.example.com/api/v1' })
        .NEXT_PUBLIC_API_BASE_URL,
    ).toBe('https://api.example.com/api/v1');
    expect(() => parseEnv({ NEXT_PUBLIC_API_BASE_URL: 'api.example.com' })).toThrow(
      /NEXT_PUBLIC_API_BASE_URL/,
    );
    expect(() => parseEnv({ NEXT_PUBLIC_APP_URL: 'not a url' })).toThrow(/NEXT_PUBLIC_APP_URL/);
  });
});

describe('navigation', () => {
  const groups = [
    { items: [{ title: 'Dashboard', href: '/dashboard', exact: true }] },
    {
      title: 'Admin',
      items: [
        { title: 'Users', href: '/users', permission: 'users:read' },
        { title: 'Roles', href: '/roles', permission: ['roles:read', 'roles:update'] },
      ],
    },
    { title: 'Dev', items: [{ title: 'Components', href: '/showcase', devOnly: true }] },
  ];

  it('hides items without every required permission, dev-only items and empty groups', () => {
    const visible = filterNavigation(groups, {
      permissions: new Set(['users:read', 'roles:read']),
      includeDevOnly: false,
    });
    expect(visible.flatMap((g) => g.items.map((i) => i.title))).toEqual(['Dashboard', 'Users']);
    expect(filterNavigation(groups, { includeDevOnly: true }).map((g) => g.title)).toEqual([
      undefined,
      'Dev',
    ]);
  });

  it('matches active items by prefix unless exact', () => {
    expect(isActive('/users/42', { href: '/users' })).toBe(true);
    expect(isActive('/usersettings', { href: '/users' })).toBe(false);
    expect(isActive('/dashboard/x', { href: '/dashboard', exact: true })).toBe(false);
  });

  it('builds breadcrumbs from navigation titles and readable segments', () => {
    expect(buildBreadcrumbs('/users/new-invite', groups)).toEqual([
      { title: 'Users', href: '/users' },
      { title: 'New invite' },
    ]);
  });
});

describe('format', () => {
  it('formats currency, file sizes, initials and relative times', () => {
    expect(formatCurrency(1284.5)).toBe('$1,284.50');
    expect(formatFileSize(512)).toBe('512 B');
    expect(formatFileSize(1536)).toBe('1.5 KB');
    expect(formatFileSize(5 * 1024 * 1024)).toBe('5 MB');
    expect(initials('  ada   king lovelace ')).toBe('AL');
    expect(initials('')).toBe('?');
    const now = new Date('2026-12-17T12:00:00Z');
    expect(formatRelative(new Date('2026-12-17T11:57:00Z'), now)).toBe('3 minutes ago');
    expect(formatRelative(new Date('2026-12-19T12:00:00Z'), now)).toBe('in 2 days');
  });
});

describe('validateFiles', () => {
  const file = (name: string, type: string, size = 10) =>
    new File([new Uint8Array(size)], name, { type });

  it('checks type (MIME, wildcard, extension), size and count', () => {
    const { accepted, rejected } = validateFiles(
      [
        file('a.png', 'image/png'),
        file('b.pdf', 'application/pdf'),
        file('c.exe', 'application/x-msdownload'),
        file('d.jpg', 'image/jpeg', 5000),
        file('e.gif', 'image/gif'),
      ],
      { accept: 'image/*,.pdf', maxSize: 1000, maxFiles: 3 },
      1,
    );
    expect(accepted.map((f) => f.name)).toEqual(['a.png', 'b.pdf']);
    expect(rejected.map((r) => [r.file.name, r.reason])).toEqual([
      ['c.exe', 'This file type isn’t allowed'],
      ['d.jpg', 'Larger than 1,000 B'.replace('1,000 B', formatFileSize(1000))],
      ['e.gif', 'Up to 3 files'],
    ]);
  });
});

describe('normalizeApiError', () => {
  const axiosError = (status: number | undefined, data?: unknown) =>
    new AxiosError(
      'Request failed',
      'ERR',
      undefined,
      undefined,
      status === undefined
        ? undefined
        : { status, statusText: '', data, headers: {}, config: { headers: new AxiosHeaders() } },
    );

  it('reads the backend error envelope, including field errors and request id', () => {
    const error = normalizeApiError(
      axiosError(422, {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid input',
          details: [
            { field: 'email', message: 'Taken' },
            { field: 'email', message: 'Second message is ignored' },
            { message: 'No field' },
          ],
        },
        requestId: 'req_1',
      }),
    );
    expect(error).toEqual({
      status: 422,
      code: 'VALIDATION_ERROR',
      message: 'Invalid input',
      fieldErrors: { email: 'Taken' },
      requestId: 'req_1',
    });
  });

  it('maps no response to NETWORK_ERROR and other failures to UNKNOWN_ERROR', () => {
    expect(normalizeApiError(axiosError(undefined)).code).toBe('NETWORK_ERROR');
    expect(normalizeApiError(axiosError(502, '<html>')).code).toBe('UNKNOWN_ERROR');
    expect(normalizeApiError(new Error('boom'))).toMatchObject({
      status: 0,
      code: 'UNKNOWN_ERROR',
      message: 'boom',
    });
  });
});
