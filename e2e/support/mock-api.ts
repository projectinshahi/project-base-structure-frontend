import type { BrowserContext, Route } from '@playwright/test';

/**
 * Test-only stand-in for the backend API, so browser tests run without a database. It answers
 * /api/v1/* in the browser with the backend's envelopes and status codes and enforces bearer tokens
 * and permissions the way the backend does. Never imported by the app.
 */

export const PASSWORD = 'correct-horse-9';
const ALL = [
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
  ...['read', 'create', 'update', 'delete'].map((a) => `categories:${a}`), // sample module
];

const iso = (minutesAgo: number) => new Date(Date.now() - minutesAgo * 60_000).toISOString();
const uuid = (n: number) => `0193c1d2-7a5e-7c3b-9f00-${n.toString().padStart(12, '0')}`;
// 1×1 transparent PNG, served as the uploaded avatar.
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=',
  'base64',
);

interface MockUser {
  id: string;
  email: string;
  name: string;
  status: 'ACTIVE' | 'INACTIVE';
  emailVerified: boolean;
  roleIds: string[];
  avatarUrl: string | null;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface MockApiOptions {
  /** Permissions of the signed-in user. Default: all. */
  permissions?: string[];
}

export function createMockApi(options: MockApiOptions = {}) {
  const roles = [
    {
      id: uuid(1),
      name: 'admin',
      description: 'Everything',
      isSystem: true,
      permissions: [...ALL],
    },
    { id: uuid(2), name: 'user', description: 'Signed-in basics', isSystem: true, permissions: [] },
    {
      id: uuid(3),
      name: 'support',
      description: 'Helps customers',
      isSystem: false,
      permissions: ['users:read', 'users:reset-password'],
    },
  ];
  // The signed-in user gets a role carrying exactly the requested permissions.
  if (options.permissions) {
    roles.push({
      id: uuid(4),
      name: 'limited',
      description: 'Exactly the permissions this test needs',
      isSystem: false,
      permissions: options.permissions,
    });
  }
  const meRole = options.permissions ? uuid(4) : uuid(1);

  const users: MockUser[] = [
    {
      id: uuid(100),
      email: 'maria@example.com',
      name: 'Maria Lindqvist',
      status: 'ACTIVE',
      emailVerified: true,
      roleIds: [meRole],
      avatarUrl: null,
      lastLoginAt: iso(60),
      createdAt: iso(60 * 24 * 40),
    },
    ...Array.from({ length: 23 }, (_, i): MockUser => ({
      id: uuid(101 + i),
      email: `person${(i + 1).toString()}@example.com`,
      name: `Person ${(i + 1).toString()}`,
      status: i % 6 === 5 ? 'INACTIVE' : 'ACTIVE',
      emailVerified: i % 4 !== 3,
      roleIds: [i % 5 === 0 ? uuid(3) : uuid(2)],
      avatarUrl: null,
      lastLoginAt: i % 3 ? iso(i * 90) : null,
      createdAt: iso(60 * 24 * (30 - i)),
    })),
  ];
  const notifications = [
    {
      id: uuid(200),
      type: 'security',
      title: 'New sign-in from Chrome on macOS',
      body: 'If this wasn’t you, change your password.',
      data: null,
      readAt: null,
      createdAt: iso(5),
    },
    {
      id: uuid(201),
      type: 'system',
      title: 'Role “support” updated',
      body: null,
      data: null,
      readAt: null,
      createdAt: iso(90),
    },
    {
      id: uuid(202),
      type: 'system',
      title: 'Welcome aboard',
      body: 'Your account is ready.',
      data: null,
      readAt: iso(60 * 24),
      createdAt: iso(60 * 24 * 2),
    },
  ];
  const auditLogs = Array.from({ length: 12 }, (_, i) => ({
    id: uuid(300 + i),
    action: ['auth.login', 'user.created', 'user.updated', 'role.updated'][i % 4]!,
    actor: { id: uuid(100), name: 'Maria Lindqvist', email: 'maria@example.com' },
    entityType: ['session', 'user', 'user', 'role'][i % 4]!,
    entityId: uuid(101 + i),
    metadata: i % 4 === 1 ? { email: `person${(i + 1).toString()}@example.com` } : null,
    ip: '203.0.113.7',
    userAgent: 'Mozilla/5.0',
    requestId: `req-${i.toString()}`,
    createdAt: iso(i * 37 + 3),
  }));

  // Sample module
  const categories = Array.from({ length: 12 }, (_, i) => ({
    id: uuid(800 + i),
    name: `Category ${(i + 1).toString().padStart(2, '0')}`,
    slug: `category-${(i + 1).toString().padStart(2, '0')}`,
    description: i % 3 ? null : 'A short description of what belongs here',
    isActive: i % 5 !== 4,
    createdBy: null,
    createdAt: iso(60 * 24 * (20 - i)),
    updatedAt: iso(60 * (i + 1)),
  }));

  const state = {
    /** A refresh cookie exists (the user is signed in on the "server"). */
    signedIn: false,
    /** The backend is down: every call fails the way the Next proxy does. */
    unavailable: false,
    tokens: new Set<string>(),
    tokenCounter: 0,
    refreshCalls: 0,
    lastRequestAt: 0,
    /** Requests the mock had no handler for (tests assert this stays empty). */
    unhandled: [] as string[],
    users,
    roles,
    notifications,
  };

  const me = () => users[0]!;
  const permissionsOf = (u: MockUser) => [
    ...new Set(u.roleIds.flatMap((id) => roles.find((r) => r.id === id)?.permissions ?? [])),
  ];
  const currentUser = () => ({
    id: me().id,
    email: me().email,
    name: me().name,
    status: me().status,
    emailVerified: me().emailVerified,
    emailVerifiedAt: me().emailVerified ? me().createdAt : null,
    avatarUrl: me().avatarUrl,
    roles: me().roleIds.map((id) => roles.find((r) => r.id === id)!.name),
    permissions: permissionsOf(me()),
  });
  const adminView = (u: MockUser) => ({
    id: u.id,
    email: u.email,
    name: u.name,
    status: u.status,
    emailVerified: u.emailVerified,
    emailVerifiedAt: u.emailVerified ? u.createdAt : null,
    lastLoginAt: u.lastLoginAt,
    avatarUrl: u.avatarUrl,
    roles: u.roleIds.map((id) => ({ id, name: roles.find((r) => r.id === id)!.name })),
    createdAt: u.createdAt,
    updatedAt: u.createdAt,
  });
  const roleView = (r: (typeof roles)[number]) => ({
    ...r,
    userCount: users.filter((u) => u.roleIds.includes(r.id)).length,
  });
  const issueToken = () => {
    state.signedIn = true;
    const token = `access-${(++state.tokenCounter).toString()}`;
    state.tokens.add(token);
    return { accessToken: token, tokenType: 'Bearer', expiresIn: 900, user: currentUser() };
  };

  const json = (route: Route, status: number, body?: unknown) =>
    route.fulfill({
      status,
      contentType: 'application/json',
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  const ok = (route: Route, data: unknown, status = 200) =>
    json(route, status, { success: true, data });
  const fail = (
    route: Route,
    status: number,
    code: string,
    message: string,
    details?: { field?: string; message: string }[],
  ) =>
    json(route, status, {
      success: false,
      error: { code, message, ...(details ? { details } : {}) },
      requestId: 'req-mock',
    });
  const paged = (route: Route, rows: unknown[], url: URL) => {
    const page = Number(url.searchParams.get('page') ?? 1);
    const pageSize = Number(url.searchParams.get('pageSize') ?? 20);
    return json(route, 200, {
      success: true,
      data: rows.slice((page - 1) * pageSize, page * pageSize),
      meta: {
        page,
        pageSize,
        totalItems: rows.length,
        totalPages: Math.max(1, Math.ceil(rows.length / pageSize)),
      },
    });
  };

  async function handle(route: Route) {
    state.lastRequestAt = Date.now();
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname.replace(/^\/api\/v1/, '');
    const method = request.method();
    const body = (() => {
      try {
        return (request.postDataJSON() ?? {}) as Record<string, unknown>;
      } catch {
        return {};
      }
    })();

    if (state.unavailable) {
      // What the Next.js rewrite returns when the backend can't be reached.
      return route.fulfill({
        status: 500,
        contentType: 'text/plain',
        body: 'Internal Server Error',
      });
    }

    // Public endpoints
    if (method === 'POST' && path === '/auth/login') {
      if (body.email === 'unverified@example.com')
        return fail(route, 403, 'EMAIL_NOT_VERIFIED', 'Verify your email address first');
      if (body.email !== me().email || body.password !== PASSWORD)
        return fail(route, 401, 'UNAUTHENTICATED', 'Invalid email or password');
      return ok(route, issueToken());
    }
    if (method === 'POST' && path === '/auth/refresh') {
      state.refreshCalls += 1;
      return state.signedIn
        ? ok(route, issueToken())
        : fail(route, 401, 'UNAUTHENTICATED', 'No valid session');
    }
    if (method === 'POST' && path === '/auth/logout') {
      state.signedIn = false;
      state.tokens.clear();
      return route.fulfill({ status: 204 });
    }
    if (
      method === 'POST' &&
      ['/auth/register', '/auth/forgot-password', '/auth/resend-verification'].includes(path)
    )
      return ok(route, { message: 'If the address can be used, we sent an email.' }, 202);
    if (method === 'POST' && path === '/auth/reset-password')
      return body.token === 'valid-reset-token'
        ? ok(route, { message: 'Password updated' })
        : fail(route, 400, 'INVALID_TOKEN', 'This link is invalid or has expired');
    if (method === 'POST' && path === '/auth/verify-email')
      return body.token === 'valid-verify-token'
        ? ok(route, { message: 'Email verified' })
        : fail(route, 400, 'INVALID_TOKEN', 'This link is invalid or has expired');
    if (method === 'GET' && /^\/files\/[^/]+\/content$/.test(path))
      return route.fulfill({ status: 200, contentType: 'image/png', body: PNG });

    // Everything below needs a valid access token.
    const token = request.headers().authorization?.replace(/^Bearer /, '');
    if (!token) return fail(route, 401, 'UNAUTHENTICATED', 'Sign in to continue');
    if (!state.tokens.has(token)) return fail(route, 401, 'TOKEN_EXPIRED', 'Access token expired');
    const need = (permission: string) => {
      if (permissionsOf(me()).includes(permission)) return false;
      void fail(route, 403, 'FORBIDDEN', 'You do not have permission to do this');
      return true;
    };

    if (method === 'GET' && path === '/auth/me') return ok(route, currentUser());
    if (method === 'POST' && path === '/auth/logout-all') {
      state.signedIn = false;
      state.tokens.clear();
      return ok(route, { message: 'Signed out everywhere' });
    }
    if (method === 'POST' && path === '/auth/change-password') {
      if (body.currentPassword !== PASSWORD)
        return fail(route, 400, 'VALIDATION_ERROR', 'Invalid input', [
          { field: 'currentPassword', message: 'Current password is incorrect' },
        ]);
      state.tokens.clear();
      return ok(route, issueToken());
    }
    if (method === 'PATCH' && path === '/users/me') {
      if (typeof body.name === 'string') me().name = body.name;
      return ok(route, currentUser());
    }
    if (path === '/users/me/avatar') {
      me().avatarUrl = method === 'DELETE' ? null : `/api/v1/files/${uuid(900)}/content`;
      return ok(route, currentUser());
    }

    if (method === 'GET' && path === '/users') {
      if (need('users:read')) return;
      const q = url.searchParams.get('q')?.toLowerCase();
      const status = url.searchParams.get('status');
      const rows = users
        .filter((u) => !q || `${u.name} ${u.email}`.toLowerCase().includes(q))
        .filter((u) => !status || u.status === status)
        .toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map(adminView);
      return paged(route, rows, url);
    }
    if (method === 'POST' && path === '/users') {
      if (need('users:create')) return;
      if (users.some((u) => u.email === body.email))
        return fail(route, 409, 'CONFLICT', 'A user with this email already exists', [
          { field: 'email', message: 'This email is already in use' },
        ]);
      const user: MockUser = {
        id: uuid(500 + users.length),
        email: String(body.email),
        name: String(body.name),
        status: body.status === 'INACTIVE' ? 'INACTIVE' : 'ACTIVE',
        emailVerified: false,
        roleIds: (body.roleIds as string[] | undefined) ?? [uuid(2)],
        avatarUrl: null,
        lastLoginAt: null,
        createdAt: new Date().toISOString(),
      };
      users.push(user);
      return ok(route, adminView(user), 201);
    }
    const userMatch = /^\/users\/([^/]+)(\/status|\/roles|\/password-reset)?$/.exec(path);
    if (userMatch) {
      const user = users.find((u) => u.id === userMatch[1]);
      if (!user) return fail(route, 404, 'NOT_FOUND', 'User not found');
      const action = userMatch[2];
      if (action === '/status') {
        if (need('users:update-status')) return;
        user.status = body.status as MockUser['status'];
      } else if (action === '/roles') {
        if (need('users:assign-roles')) return;
        user.roleIds = body.roleIds as string[];
      } else if (action === '/password-reset') {
        if (need('users:reset-password')) return;
        return ok(route, { message: 'Password reset email sent' }, 202);
      } else if (method === 'PATCH') {
        if (need('users:update')) return;
        if (typeof body.name === 'string') user.name = body.name;
      }
      return ok(route, adminView(user));
    }

    if (method === 'GET' && path === '/roles') {
      if (need('roles:read')) return;
      return ok(route, roles.map(roleView));
    }
    if (method === 'GET' && path === '/permissions') {
      if (need('roles:read')) return;
      return ok(
        route,
        ALL.map((key, i) => ({ id: uuid(600 + i), key, description: null })),
      );
    }
    if (method === 'POST' && path === '/roles') {
      if (need('roles:create')) return;
      const role = {
        id: uuid(700 + roles.length),
        name: String(body.name),
        description: (body.description as string | undefined) ?? '',
        isSystem: false,
        permissions: (body.permissions as string[] | undefined) ?? [],
      };
      roles.push(role);
      return ok(route, roleView(role), 201);
    }
    const roleMatch = /^\/roles\/([^/]+)(\/permissions)?$/.exec(path);
    if (roleMatch) {
      const role = roles.find((r) => r.id === roleMatch[1]);
      if (!role) return fail(route, 404, 'NOT_FOUND', 'Role not found');
      if (role.isSystem && method !== 'GET')
        return fail(route, 403, 'FORBIDDEN', 'System roles can’t be changed');
      if (method === 'DELETE') {
        if (need('roles:delete')) return;
        roles.splice(roles.indexOf(role), 1);
        return route.fulfill({ status: 204 });
      }
      if (need('roles:update')) return;
      if (roleMatch[2]) role.permissions = body.permissions as string[];
      else Object.assign(role, body);
      return ok(route, roleView(role));
    }

    if (method === 'GET' && path === '/notifications') {
      const unread = url.searchParams.get('unread') === 'true';
      return paged(
        route,
        notifications.filter((n) => !unread || !n.readAt),
        url,
      );
    }
    if (method === 'GET' && path === '/notifications/unread-count')
      return ok(route, { count: notifications.filter((n) => !n.readAt).length });
    if (method === 'POST' && path === '/notifications/read-all') {
      for (const n of notifications) n.readAt ??= new Date().toISOString();
      return ok(route, { updated: notifications.length });
    }
    const readMatch = /^\/notifications\/([^/]+)\/read$/.exec(path);
    if (readMatch) {
      const n = notifications.find((x) => x.id === readMatch[1]);
      if (!n) return fail(route, 404, 'NOT_FOUND', 'Notification not found');
      n.readAt ??= new Date().toISOString();
      return ok(route, n);
    }

    // Sample module
    const categoryMatch = /^\/categories(?:\/([^/]+))?$/.exec(path);
    if (categoryMatch) {
      const action = { GET: 'read', POST: 'create', PATCH: 'update', DELETE: 'delete' }[method];
      if (need(`categories:${action ?? ''}`)) return;
      if (method === 'GET') {
        const q = url.searchParams.get('q')?.toLowerCase();
        const isActive = url.searchParams.get('isActive');
        const rows = categories
          .filter((c) => !q || `${c.name} ${c.slug}`.toLowerCase().includes(q))
          .filter((c) => !isActive || String(c.isActive) === isActive)
          .toSorted((a, b) => a.name.localeCompare(b.name));
        return paged(route, rows, url);
      }
      const current = categories.find((c) => c.id === categoryMatch[1]);
      if (method === 'POST') {
        const name = String(body.name);
        const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        const message = 'A category with this name already exists';
        if (categories.some((c) => c.slug === slug))
          return fail(route, 409, 'CONFLICT', message, [{ field: 'name', message }]);
        const now = new Date().toISOString();
        const category = {
          id: uuid(850 + categories.length),
          name,
          slug,
          description: (body.description as string | null | undefined) ?? null,
          isActive: body.isActive !== false,
          createdBy: null,
          createdAt: now,
          updatedAt: now,
        };
        categories.push(category);
        return ok(route, category, 201);
      }
      if (!current) return fail(route, 404, 'NOT_FOUND', 'Category not found');
      if (method === 'DELETE') {
        categories.splice(categories.indexOf(current), 1);
        return route.fulfill({ status: 204 });
      }
      return ok(route, Object.assign(current, body));
    }

    if (method === 'GET' && path === '/audit-logs') {
      if (need('audit:read')) return;
      return paged(route, auditLogs, url);
    }

    state.unhandled.push(`${method} ${path}`);
    return fail(route, 404, 'NOT_FOUND', `No mock for ${method} ${path}`);
  }

  return {
    state,
    /** Answer /api/v1 for every page in the context (tabs share the same "server"). */
    install: (context: BrowserContext) => context.route('**/api/v1/**', handle),
    /** Expire every access token: the next request gets 401 TOKEN_EXPIRED. */
    expireAccessTokens: () => state.tokens.clear(),
  };
}
