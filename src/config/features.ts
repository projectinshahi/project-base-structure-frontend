import { isDevelopment } from './env';

/**
 * Feature flags: turn optional parts of the starter on or off per project. Flags are plain
 * constants (no runtime service); read them through `features.*`.
 */
export const features = {
  /** Public marketing pages ("/"). Off = "/" redirects to the dashboard. */
  publicSite: true,
  /** Notification bell in the admin header. */
  notifications: true,
  /** Light/dark switcher in headers. */
  themeSwitcher: true,
  /** Component showcase at /showcase (always off in production builds). */
  showcase: isDevelopment,
} as const;

export type FeatureFlag = keyof typeof features;
