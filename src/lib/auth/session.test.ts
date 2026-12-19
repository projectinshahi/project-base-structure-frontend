import { delay, http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { apiClient } from '@/lib/api/client';
import { normalizeApiError } from '@/lib/api/errors';
import { authToken, currentUser, fail, ok } from '@/test/fixtures';
import { api, server, setupMockServer } from '@/test/msw';
import {
  getAccessToken,
  onSessionEvent,
  restoreSession,
  type SessionEvent,
  signOut,
  startSession,
} from './session';

setupMockServer();

function recordEvents() {
  const events: SessionEvent['type'][] = [];
  const reasons: unknown[] = [];
  onSessionEvent((e) => {
    events.push(e.type);
    if (e.type === 'anonymous') reasons.push(e.reason);
  });
  return { events, reasons };
}

/** A protected endpoint that only accepts the given tokens; counts calls per token. */
function protectedEndpoint(validTokens: Set<string>, seen: string[] = []) {
  return http.get(api('/things'), ({ request }) => {
    const token = request.headers.get('authorization')?.replace('Bearer ', '') ?? '';
    seen.push(token);
    return validTokens.has(token)
      ? HttpResponse.json(ok({ token }))
      : HttpResponse.json(fail('TOKEN_EXPIRED', 'Access token expired'), { status: 401 });
  });
}

/** Refresh endpoint issuing access-2, access-3, … and counting calls. */
function refreshEndpoint(counter: { calls: number }, valid: Set<string>, wait = 30) {
  return http.post(api('/auth/refresh'), async () => {
    counter.calls++;
    await delay(wait);
    const token = `access-${(counter.calls + 1).toString()}`;
    valid.add(token);
    return HttpResponse.json(ok(authToken(token)));
  });
}

describe('session restore', () => {
  it('restores a session from the refresh cookie after a reload', async () => {
    server.use(http.post(api('/auth/refresh'), () => HttpResponse.json(ok(authToken('access-9')))));
    const { events } = recordEvents();
    await restoreSession();
    expect(events).toEqual(['restoring', 'authenticated']);
    expect(getAccessToken()).toBe('access-9');
  });

  it('is anonymous without a valid refresh cookie', async () => {
    server.use(
      http.post(api('/auth/refresh'), () =>
        HttpResponse.json(fail('UNAUTHENTICATED', 'No active session'), { status: 401 }),
      ),
    );
    const { events } = recordEvents();
    await restoreSession();
    expect(events).toEqual(['restoring', 'anonymous']);
    expect(getAccessToken()).toBeNull();
  });

  it('reports an unreachable backend as unavailable, not as signed out', async () => {
    server.use(http.post(api('/auth/refresh'), () => HttpResponse.error()));
    const { events } = recordEvents();
    await restoreSession();
    expect(events).toEqual(['restoring', 'unavailable']);
  });

  it('treats the backend’s 503 and a proxy 500 without an envelope as unavailable', async () => {
    for (const response of [
      HttpResponse.json(fail('SERVICE_UNAVAILABLE', 'Database unavailable'), { status: 503 }),
      new HttpResponse('Internal Server Error', { status: 500 }),
    ]) {
      server.use(http.post(api('/auth/refresh'), () => response.clone()));
      const { events } = recordEvents();
      await restoreSession();
      expect(events.at(-1)).toBe('unavailable');
    }
  });
});

const rateLimited = () =>
  HttpResponse.json(fail('RATE_LIMITED', 'Too many requests'), { status: 429 });

describe('a session only ends when the server says so', () => {
  it('a rate-limited refresh keeps the session, on reload and during a request', async () => {
    server.use(protectedEndpoint(new Set()), http.post(api('/auth/refresh'), rateLimited));
    const { events } = recordEvents();
    await restoreSession();
    expect(events).toEqual(['restoring', 'unavailable']);

    startSession(authToken('access-1'), { broadcast: false });
    const error = await apiClient.get('/things').catch((e: unknown) => normalizeApiError(e));
    expect(error).toMatchObject({ status: 429 });
    expect(getAccessToken()).toBe('access-1');
  });

  it('a refresh that finishes after signing out does not bring the session back', async () => {
    const refresh = { calls: 0 };
    server.use(
      protectedEndpoint(new Set()),
      refreshEndpoint(refresh, new Set(), 80),
      http.post(api('/auth/logout'), () => new HttpResponse(null, { status: 204 })),
    );
    startSession(authToken('access-1'), { broadcast: false });
    const { events, reasons } = recordEvents();
    const request = apiClient.get('/things').catch(() => 'failed');
    await vi.waitFor(() => expect(refresh.calls).toBe(1));
    await signOut();
    expect(await request).toBe('failed');
    expect(getAccessToken()).toBeNull();
    expect(events).not.toContain('authenticated');
    expect(reasons).toEqual(['signed-out']); // not overwritten by "expired"
  });

  it('ends the session when a changed email must be confirmed first', async () => {
    server.use(
      http.get(api('/things'), () =>
        HttpResponse.json(fail('EMAIL_NOT_VERIFIED', 'Verify first'), { status: 403 }),
      ),
    );
    startSession(authToken('access-1'), { broadcast: false });
    const { reasons } = recordEvents();
    await expect(apiClient.get('/things')).rejects.toBeDefined();
    expect(reasons).toEqual(['unverified']);
  });
});

describe('API client interceptors', () => {
  it('sends the access token as a Bearer header, and nothing when signed out', async () => {
    const seen: string[] = [];
    server.use(protectedEndpoint(new Set(['access-1']), seen));
    await expect(apiClient.get('/things')).rejects.toBeDefined();
    startSession(authToken('access-1'), { broadcast: false });
    await apiClient.get('/things');
    expect(seen).toEqual(['', 'access-1']);
  });

  it('refreshes an expired token once and retries the request', async () => {
    const valid = new Set<string>();
    const refresh = { calls: 0 };
    server.use(protectedEndpoint(valid), refreshEndpoint(refresh, valid));
    startSession(authToken('access-1'), { broadcast: false });

    const response = await apiClient.get<{ data: { token: string } }>('/things');
    expect(response.data.data.token).toBe('access-2');
    expect(refresh.calls).toBe(1);
    expect(getAccessToken()).toBe('access-2');
  });

  it('shares one refresh between concurrent 401 responses', async () => {
    const valid = new Set<string>();
    const refresh = { calls: 0 };
    server.use(protectedEndpoint(valid), refreshEndpoint(refresh, valid, 80));
    startSession(authToken('access-1'), { broadcast: false });

    const results = await Promise.all(
      Array.from({ length: 5 }, () => apiClient.get<{ data: { token: string } }>('/things')),
    );
    expect(refresh.calls).toBe(1);
    expect(results.map((r) => r.data.data.token)).toEqual(Array(5).fill('access-2'));
  });

  it('retries only once: a second 401 after refreshing is returned, not looped', async () => {
    const seen: string[] = [];
    const refresh = { calls: 0 };
    // The refresh "works" but the protected endpoint never accepts any token.
    server.use(protectedEndpoint(new Set(), seen), refreshEndpoint(refresh, new Set()));
    startSession(authToken('access-1'), { broadcast: false });

    const error = await apiClient.get('/things').catch((e: unknown) => normalizeApiError(e));
    expect(error).toMatchObject({ status: 401, code: 'TOKEN_EXPIRED' });
    expect(refresh.calls).toBe(1);
    expect(seen).toEqual(['access-1', 'access-2']);
  });

  it('ends the session as "expired" when the refresh is rejected (revoked or expired)', async () => {
    server.use(
      protectedEndpoint(new Set()),
      http.post(api('/auth/refresh'), () =>
        HttpResponse.json(fail('UNAUTHENTICATED', 'Session is no longer valid'), { status: 401 }),
      ),
    );
    startSession(authToken('access-1'), { broadcast: false });
    const { events, reasons } = recordEvents();

    await expect(apiClient.get('/things')).rejects.toBeDefined();
    expect(events).toContain('anonymous');
    expect(reasons).toEqual(['expired']);
    expect(getAccessToken()).toBeNull();
  });

  it('keeps the session when the backend is unreachable during the refresh', async () => {
    server.use(
      protectedEndpoint(new Set()),
      http.post(api('/auth/refresh'), () => HttpResponse.error()),
    );
    startSession(authToken('access-1'), { broadcast: false });
    const { events } = recordEvents();

    const error = await apiClient.get('/things').catch((e: unknown) => normalizeApiError(e));
    expect(error).toMatchObject({ code: 'NETWORK_ERROR', status: 0 });
    expect(events).not.toContain('anonymous');
    expect(getAccessToken()).toBe('access-1');
  });

  it('ends the session when the account was deactivated (403 ACCOUNT_DISABLED)', async () => {
    server.use(
      http.get(api('/things'), () =>
        HttpResponse.json(fail('ACCOUNT_DISABLED', 'Account is disabled'), { status: 403 }),
      ),
    );
    startSession(authToken('access-1'), { broadcast: false });
    const { reasons } = recordEvents();
    await expect(apiClient.get('/things')).rejects.toBeDefined();
    expect(reasons).toEqual(['disabled']);
  });

  it('reloads the user’s permissions after a 403 FORBIDDEN', async () => {
    const fresh = currentUser({ permissions: ['users:read'] });
    server.use(
      http.get(api('/things'), () =>
        HttpResponse.json(fail('FORBIDDEN', 'Forbidden'), { status: 403 }),
      ),
      http.get(api('/auth/me'), () => HttpResponse.json(ok(fresh))),
    );
    startSession(authToken('access-1'), { broadcast: false });
    const updated = new Promise<string[]>((resolve) =>
      onSessionEvent((e) => {
        if (e.type === 'user-updated') resolve(e.user.permissions);
      }),
    );
    await expect(apiClient.get('/things')).rejects.toBeDefined();
    expect(await updated).toEqual(['users:read']);
  });
});

describe('sign-out', () => {
  it('revokes the session on the server and clears it locally', async () => {
    let called = false;
    server.use(
      http.post(api('/auth/logout'), () => {
        called = true;
        return new HttpResponse(null, { status: 204 });
      }),
    );
    startSession(authToken('access-1'), { broadcast: false });
    const { reasons } = recordEvents();
    expect(await signOut()).toBe(true);
    expect(called).toBe(true);
    expect(reasons).toEqual(['signed-out']);
    expect(getAccessToken()).toBeNull();
  });

  it.each([
    ['unreachable', () => HttpResponse.error()],
    ['refusing', rateLimited],
  ])('clears the local session when the server is %s, and says so', async (_name, respond) => {
    server.use(http.post(api('/auth/logout'), respond));
    startSession(authToken('access-1'), { broadcast: false });
    expect(await signOut()).toBe(false);
    expect(getAccessToken()).toBeNull();
  });
});
