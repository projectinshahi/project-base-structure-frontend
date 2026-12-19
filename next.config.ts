import type { NextConfig } from 'next';

const isDev = process.env.NODE_ENV !== 'production';

/**
 * Same-origin API integration (default): the browser calls `/api/...` on this origin and Next.js
 * proxies it to the backend, so the refresh cookie stays first-party and no CORS is needed.
 * Leave API_PROXY_TARGET empty when the API is served from another origin
 * (set NEXT_PUBLIC_API_BASE_URL to its absolute URL instead).
 */
const apiProxyTarget = process.env.API_PROXY_TARGET?.trim().replace(/\/+$/, '');
if (apiProxyTarget && !/^https?:\/\//.test(apiProxyTarget)) {
  throw new Error('API_PROXY_TARGET must be an http(s) URL, e.g. http://localhost:4000');
}

if (!isDev && !apiProxyTarget && !/^https?:/.test(process.env.NEXT_PUBLIC_API_BASE_URL ?? '')) {
  // Rewrites are fixed at build time: setting the variable only for `next start` has no effect.
  console.warn(
    'API_PROXY_TARGET is not set for this build: /api requests will return 404 unless a proxy in ' +
      'front of this app routes them to the backend. See ENV_SETUP.md.',
  );
}

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
  // Script/style sources are not restricted: that needs per-request nonces, which turn off static
  // rendering. See SECURITY.md before adding a stricter policy.
  {
    key: 'Content-Security-Policy',
    value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
  },
  ...(isDev ? [] : [{ key: 'Strict-Transport-Security', value: 'max-age=31536000' }]),
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Enables forbidden() / unauthorized() from next/navigation, rendered by app/forbidden.tsx with HTTP 403.
  experimental: { authInterrupts: true },
  // Development-only routes (the component showcase) are named *.dev.tsx: they are not even
  // compiled into a production build.
  pageExtensions: isDev ? ['dev.tsx', 'tsx', 'ts'] : ['tsx', 'ts'],
  headers() {
    return Promise.resolve([{ source: '/:path*', headers: securityHeaders }]);
  },
  rewrites() {
    return Promise.resolve(
      apiProxyTarget
        ? [{ source: '/api/:path*', destination: `${apiProxyTarget}/api/:path*` }]
        : [],
    );
  },
};

export default nextConfig;
