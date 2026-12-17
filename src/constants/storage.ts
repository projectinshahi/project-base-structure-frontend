/** Cookie / storage / cross-tab keys used by the UI. Auth tokens are never stored. */
export const SIDEBAR_COOKIE = 'sidebar_collapsed';

/** Web Locks name: one token refresh at a time across all tabs of this origin. */
export const AUTH_REFRESH_LOCK = 'auth:refresh';

/** BroadcastChannel name: sign-in / sign-out events shared between tabs. */
export const AUTH_CHANNEL = 'auth';
