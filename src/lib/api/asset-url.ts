import { env } from '@/config/env';

/**
 * URLs the API returns relative to its own origin (avatars, file content: "/api/v1/files/…").
 * Same-origin setup: used as is. API on another origin: resolved against that origin.
 */
export function apiAssetUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (/^https?:\/\//.test(path)) return path;
  const base = env.NEXT_PUBLIC_API_BASE_URL;
  return /^https?:\/\//.test(base) ? new URL(path, base).toString() : path;
}
