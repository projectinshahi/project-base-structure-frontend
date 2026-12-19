import axios from 'axios';
import { env } from '@/config/env';
import { AUTH_CHANNEL, AUTH_REFRESH_LOCK } from '@/constants/storage';
import { type ApiError, normalizeApiError } from '@/lib/api/errors';
import type { ApiSuccess, Schema } from '@/lib/api/types';

/**
 * The browser session. The access token lives only in this module's memory (never in
 * localStorage, sessionStorage or a readable cookie); the refresh token is the backend's
 * httpOnly cookie, which JavaScript can't read. A page reload restores the session by calling
 * /auth/refresh. The UI learns about changes through `onSessionEvent` (bridged into Redux by
 * SessionProvider).
 */

export type SessionUser = Schema<'CurrentUser'>;
type AuthToken = Schema<'AuthToken'>;

export type SessionEndReason = 'signed-out' | 'expired' | 'disabled' | 'unverified';

export type SessionEvent =
  | { type: 'restoring' }
  | { type: 'authenticated'; user: SessionUser }
  | { type: 'user-updated'; user: SessionUser }
  | { type: 'anonymous'; reason?: SessionEndReason }
  | { type: 'unavailable'; error: ApiError };

/**
 * - rejected: the server says there is no valid session
 * - unavailable: anything else went wrong (offline, 5xx, rate limit…); the session may be valid
 * - superseded: the session changed while refreshing (sign-out, new sign-in); result discarded
 */
export type RefreshOutcome =
  | { ok: true; user: SessionUser }
  | { ok: false; reason: 'rejected' | 'unavailable'; error: ApiError }
  | { ok: false; reason: 'superseded' };

type ChannelMessage = { type: 'signed-in' } | { type: 'signed-out' };

/** Auth calls go around the app client: its interceptors are the ones calling them. */
const http = axios.create({
  baseURL: env.NEXT_PUBLIC_API_BASE_URL,
  withCredentials: true,
  timeout: 15_000,
  headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
});

let accessToken: string | null = null;
/** Changes whenever a session starts or ends, so a late refresh can't bring an old one back. */
let generation = 0;
let refreshing: Promise<RefreshOutcome> | null = null;
let userReload: Promise<void> | null = null;
let channel: BroadcastChannel | null = null;
const listeners = new Set<(event: SessionEvent) => void>();

export const getAccessToken = () => accessToken;

export function onSessionEvent(listener: (event: SessionEvent) => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function emit(event: SessionEvent) {
  for (const listener of listeners) listener(event);
}

function broadcast(message: ChannelMessage) {
  channel?.postMessage(message);
}

/** Keeps a new session: after login, refresh or a password change (which rotates it). */
export function startSession(token: AuthToken, options: { broadcast?: boolean } = {}) {
  accessToken = token.accessToken;
  generation += 1;
  emit({ type: 'authenticated', user: token.user });
  if (options.broadcast ?? true) broadcast({ type: 'signed-in' });
}

/** Forgets the session locally. Explicit sign-outs are announced to the other tabs. */
export function endSession(reason: SessionEndReason) {
  accessToken = null;
  generation += 1;
  emit({ type: 'anonymous', reason });
  if (reason === 'signed-out') broadcast({ type: 'signed-out' });
}

export function updateSessionUser(user: SessionUser) {
  emit({ type: 'user-updated', user });
}

/** One refresh at a time across tabs, so two tabs never rotate the same cookie concurrently. */
function withRefreshLock<T>(task: () => Promise<T>): Promise<T> {
  const locks = typeof navigator === 'undefined' ? undefined : navigator.locks;
  return locks ? locks.request(AUTH_REFRESH_LOCK, task) : task();
}

/**
 * Exchanges the refresh cookie for a new access token. Single-flight: every caller that arrives
 * while a refresh is running shares it. Never throws.
 */
export function refreshSession(): Promise<RefreshOutcome> {
  const startedIn = generation;
  refreshing ??= withRefreshLock(async (): Promise<RefreshOutcome> => {
    if (generation !== startedIn) return { ok: false, reason: 'superseded' };
    try {
      const { data } = await http.post<ApiSuccess<AuthToken>>('/auth/refresh', {});
      if (generation !== startedIn) return { ok: false, reason: 'superseded' };
      startSession(data.data, { broadcast: false });
      return { ok: true, user: data.data.user };
    } catch (error) {
      if (generation !== startedIn) return { ok: false, reason: 'superseded' };
      const apiError = normalizeApiError(error);
      // Only the server's explicit "no" ends a session; a rate limit or an outage must not.
      const rejected = apiError.status === 401 || apiError.code === 'ACCOUNT_DISABLED';
      return { ok: false, reason: rejected ? 'rejected' : 'unavailable', error: apiError };
    }
  }).finally(() => {
    refreshing = null;
  });
  return refreshing;
}

/**
 * Restores the session after a page load (or a sign-in in another tab). No cookie, an expired
 * or a revoked session → anonymous. A backend that can't be reached → unavailable, which the
 * UI shows as a retryable error instead of signing the user out.
 */
export async function restoreSession(): Promise<void> {
  emit({ type: 'restoring' });
  const outcome = await refreshSession();
  if (outcome.ok || outcome.reason === 'superseded') return;
  if (outcome.reason === 'unavailable') {
    emit({ type: 'unavailable', error: outcome.error });
  } else {
    accessToken = null;
    emit({ type: 'anonymous' });
  }
}

/**
 * Signs out this browser: revokes the session on the server and clears it here. Returns false
 * when the server didn't confirm it (the local session is cleared anyway, but the server-side
 * session stays valid until it expires).
 */
export async function signOut(): Promise<boolean> {
  const revoked = await http.post('/auth/logout', {}).then(
    () => true,
    () => false,
  );
  endSession('signed-out');
  return revoked;
}

/**
 * Reloads the signed-in user (roles, permissions). Called when the API answers 403, so the UI
 * drops permissions the server no longer grants. Concurrent calls share one request.
 */
export function reloadSessionUser(): Promise<void> {
  const token = accessToken;
  if (!token) return Promise.resolve();
  userReload ??= http
    .get<ApiSuccess<SessionUser>>('/auth/me', { headers: { Authorization: `Bearer ${token}` } })
    .then(
      ({ data }) => {
        if (accessToken === token) updateSessionUser(data.data);
      },
      () => undefined,
    )
    .finally(() => {
      userReload = null;
    });
  return userReload;
}

/**
 * Listens to the other tabs: a sign-out there signs this tab out; a sign-in there restores the
 * session here (each tab gets its own access token through the shared cookie). A tab that is
 * already signed in refreshes quietly, because the shared cookie may now be another user's.
 */
export function connectSessionChannel(): () => void {
  if (typeof BroadcastChannel === 'undefined') return () => undefined;
  const own = new BroadcastChannel(AUTH_CHANNEL);
  channel = own;
  own.onmessage = (event: MessageEvent<ChannelMessage>) => {
    if (event.data.type === 'signed-in') {
      void (accessToken ? refreshSession() : restoreSession());
    } else if (accessToken || refreshing) {
      accessToken = null;
      generation += 1;
      emit({ type: 'anonymous', reason: 'signed-out' });
    }
  };
  return () => {
    own.close();
    if (channel === own) channel = null;
  };
}

/** Test helper: forget all module state. */
export function resetSessionForTests() {
  accessToken = null;
  refreshing = null;
  userReload = null;
  listeners.clear();
}
