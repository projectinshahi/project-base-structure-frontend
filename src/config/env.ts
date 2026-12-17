import { z } from 'zod';

/**
 * Public (browser-visible) environment, validated once at startup/build. NEXT_PUBLIC_* values
 * are inlined at build time, so each one must be referenced literally below.
 * Server-only settings (API_PROXY_TARGET) are validated in next.config.ts.
 */
const emptyToUndefined = (v: unknown) => (typeof v === 'string' && v.trim() === '' ? undefined : v);

export const envSchema = z.object({
  /** Public origin of this app: canonical URLs, Open Graph, sitemap. */
  NEXT_PUBLIC_APP_URL: z.preprocess(emptyToUndefined, z.url().default('http://localhost:3000')),
  /** API base: same-origin path (default, proxied by next.config.ts) or an absolute URL. */
  NEXT_PUBLIC_API_BASE_URL: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .trim()
      .refine((v) => v.startsWith('/') || /^https?:\/\//.test(v), 'must be a path or http(s) URL')
      .default('/api/v1'),
  ),
  /** Optional override of `site.name` per deployment (e.g. "Acme Admin (staging)"). */
  NEXT_PUBLIC_APP_NAME: z.preprocess(emptyToUndefined, z.string().trim().max(60).optional()),
  /**
   * Show the sign-up page and links. Match the backend's AUTH_REGISTRATION_ENABLED; the backend
   * refuses registration on its own when it is off.
   */
  NEXT_PUBLIC_REGISTRATION_ENABLED: z.preprocess(
    emptyToUndefined,
    z
      .enum(['true', 'false'], 'must be true or false')
      .default('true')
      .transform((v) => v === 'true'),
  ),
});

export type PublicEnv = z.infer<typeof envSchema>;

export function parseEnv(source: Record<string, string | undefined>): PublicEnv {
  const result = envSchema.safeParse(source);
  if (!result.success) {
    const issues = result.error.issues.map((i) => `  ${i.path.join('.')}: ${i.message}`);
    throw new Error(`Invalid environment variables:\n${issues.join('\n')}`);
  }
  return result.data;
}

export const env = parseEnv({
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
  NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
  NEXT_PUBLIC_REGISTRATION_ENABLED: process.env.NEXT_PUBLIC_REGISTRATION_ENABLED,
});

export const isDevelopment = process.env.NODE_ENV === 'development';
