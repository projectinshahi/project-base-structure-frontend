import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { resetSessionForTests } from '@/lib/auth/session';

/**
 * An isolated fake network for tests that call the API (MSW): every request must match a
 * handler (`server.use(...)` per test), so nothing ever reaches a real server.
 */
export const server = setupServer();

/** Call once at the top of a test file. */
export function setupMockServer() {
  beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
  afterEach(() => {
    server.resetHandlers();
    resetSessionForTests();
  });
  afterAll(() => server.close());
}

/** Matches the API on any origin (the client uses the relative base URL /api/v1). */
export const api = (path: string) => `*/api/v1${path}`;
