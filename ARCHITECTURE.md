# Architecture

## Principles

- **Foundation and features are separate.**
  - `components/`, `lib/`, `hooks/`, `config/`, `store/`, `styles/` and `validation/` are project-agnostic.
  - Business code lives in `features/<name>/`.
  - ESLint (`no-restricted-imports`) stops foundation code from importing features.
- **Routes are thin.** Files in `src/app` pick a layout, set metadata and render a feature component.
- **Configuration over code.**
  - Brand, navigation, flags, formats and theme live in `src/config`.
  - Colors live in `src/styles/theme.css`.
  - Public env is validated with Zod at startup and build time.
- **Server-driven data.**
  - The backend owns filtering, sorting and pagination.
  - The UI keeps the query state (`useDataTableState`) and maps it to the backend list standard (`toListQuery`).
- **Few dependencies.** A dependency must replace substantial code or be part of the agreed stack.

## Request and data flow

```
component → RTK Query endpoint (injected per feature into store/api.ts)
          → axiosBaseQuery → axios client (baseURL = NEXT_PUBLIC_API_BASE_URL, withCredentials)
            request interceptor: Authorization: Bearer <in-memory access token>
            response interceptor: 401 → one shared refresh → retry once · 403 → see below
          → /api/v1/... same origin → next.config rewrites → API_PROXY_TARGET (backend)
errors    → normalizeApiError → { status, code, message, fieldErrors, requestId }
          → forms: handleFormError (field errors onto fields, the rest as a toast)
          → views: <DataState>/<ErrorState requestId onRetry>
types     → openapi/openapi.json (committed copy) → openapi-typescript → src/lib/api/schema.d.ts
          → Schema<'User'>, Schema<'Role'>…
```

The same-origin proxy is the default. It keeps the backend's refresh cookie first-party and needs no
CORS. For an API on another origin, set `NEXT_PUBLIC_API_BASE_URL` to its absolute URL and leave
`API_PROXY_TARGET` empty; the backend's CORS allowlist must then include this app.

## Authentication and session

The backend issues a 15-minute access token in the response body and a refresh token in an
httpOnly cookie scoped to `/api/v1/auth`. The frontend never sees the refresh token.

| Piece                                           | Where                                                                    |
| ----------------------------------------------- | ------------------------------------------------------------------------ |
| Access token (module memory only)               | [src/lib/auth/session.ts](src/lib/auth/session.ts)                       |
| Session status and user (Redux, no token)       | [src/store/auth-slice.ts](src/store/auth-slice.ts)                       |
| Session events → Redux; cache reset on sign-out | [src/providers/session-provider.tsx](src/providers/session-provider.tsx) |
| Interceptors                                    | [src/lib/api/client.ts](src/lib/api/client.ts)                           |
| Guards, `Can`, `RequirePermission`, 403 screen  | [src/components/auth](src/components/auth)                               |
| `useAuth`, `usePermissions`                     | [src/hooks/use-auth.ts](src/hooks/use-auth.ts)                           |

Lifecycle:

1. **Sign in.** `POST /auth/login` returns `{ accessToken, user }`. `startSession` keeps the token in
   a module variable and publishes the user to Redux. The login mutation uses a `queryFn` that
   returns only the user, so the token never reaches the RTK Query cache. A test checks that the
   token is absent from the Redux state, localStorage and sessionStorage.
2. **Page load.** Nothing is persisted, so a protected page restores lazily. `AuthGuard` calls
   `restoreSession()`, which runs `POST /auth/refresh` (cookie) to get a new token and user. Public
   pages never call refresh.
3. **Expiry.** A 401 on a request that carried a token triggers one refresh:
   - The refresh is **single-flight**: concurrent 401s share one promise. Across tabs, a Web Lock
     (`navigator.locks`) serializes refreshes when the browser supports it.
   - The request is **retried once** (`_retried`).
   - If another request already refreshed, the request is retried with the newer token and no
     second refresh.
4. **Refresh rejected** (cookie expired or revoked): `endSession('expired')` clears the token and
   resets the RTK Query cache. The guard sends you to `/login?next=…` with "Your session expired".
5. **Backend unreachable** (network error, 502/503/504, `SERVICE_UNAVAILABLE`, or the proxy's plain
   500): the session is **not** ended. Guards show "Can't reach the server" with _Try again_, and
   requests surface an error state. This is separate from a failed sign-in.
6. **403.**
   - `ACCOUNT_DISABLED` ends the session.
   - `FORBIDDEN` re-reads `/auth/me`, so the navigation and pages pick up permission changes that
     an administrator made.
7. **Sign out.** `POST /auth/logout` clears the cookie. The local session ends even when the server
   is unreachable (the user is told). "Sign out of all devices" calls `/auth/logout-all`.
8. **Other tabs.** A `BroadcastChannel('auth')` sends signed-in and signed-out events. Signing out
   in one tab sends every tab to `/login`. Signing in elsewhere lets a tab that is showing the sign-in
   page restore.
9. **Open redirects.** `?next=` passes through `safeNextPath`, which accepts same-origin paths only
   and rejects `//host`, `/\host` and absolute URLs.

## Authorization

The backend is authoritative: every endpoint checks permissions on every request. The frontend only
decides what to _show_:

- Navigation items carry a `permission`; `AdminShell` hides those the user lacks.
- `<Can permission="users:create">` hides actions; `usePermissions().can()` disables menu items.
- Pages wrap their content in `<RequirePermission>`, which renders the 403 screen (`AccessDenied`)
  inline.
- A 403 from the API is shown as an error, and the user's permissions are re-read.

Because the access token lives only in browser memory, server components cannot see permissions.
The 403 screen for a missing permission is therefore rendered by the client, with HTTP 200. The
real HTTP 403 (`forbidden()` → `app/forbidden.tsx`) stays available for server-side checks a project
adds later, and `/forbidden` returns 403.

## Routing

| Group       | Layout                                                                         | Routes                                                                                          |
| ----------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| `(public)`  | `PublicLayout`                                                                 | `/`                                                                                             |
| `(auth)`    | `AuthLayout`; `GuestGuard` on login, register and forgot-password              | `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`                   |
| `(admin)`   | `AuthGuard` + `AdminShell` (sidebar state from a cookie, so there is no flash) | `/dashboard`, `/users`, `/roles`, `/audit-logs`, `/notifications`, `/profile`, `/settings`      |
| `(preview)` | none (each page mounts its own layout, no sign-in)                             | `/showcase`\*, `/showcase/admin/[[...section]]`\*, `/showcase/auth`\*                           |
| root        | `ErrorPage`                                                                    | `not-found.tsx` (404), `forbidden.tsx` (403 via `forbidden()`), `error.tsx`, `global-error.tsx` |

\* `*.dev.tsx` files, compiled only in development (`pageExtensions` in [next.config.ts](next.config.ts)).

## Decisions

1. **Tailwind 4 CSS-first tokens.** Colors are CSS variables in `theme.css`, mapped once in
   `globals.css`. Light and dark themes are two variable blocks, switched by next-themes with the
   `class` strategy. There is no JS theme object to keep in sync.
2. **shadcn/ui as source, not a dependency.** The primitives are copied into `components/ui`
   and restyled to the tokens; they use the `radix-ui` package.
   - `cn` comes from `@/lib/utils`. The shadcn CLI's extra `cn` npm package was removed as a duplicate.
   - `date-fns`, which the CLI also added, was removed: dates use `Intl` (`lib/format.ts`).
3. **Composition components own the a11y wiring.** `Field`/`FormField` generate ids and connect
   label, hint and error through `aria-describedby` and `aria-invalid`. Inputs never wire this by hand.
4. **DataTable is controlled.** The caller owns data and query state, so the same table works with
   RTK Query, a server component or the showcase's simulated server.
5. **403s.** `experimental.authInterrupts` enables `forbidden()`, which renders
   `app/forbidden.tsx` with HTTP 403; `/forbidden` calls it. Permission checks on pages run in the
   browser (see [Authorization](#authorization)).
6. **Development-only showcase.** `*.dev.tsx` page files plus the `features.showcase` flag (which
   hides its navigation entry). Production builds do not contain the routes.
7. **Committed OpenAPI copy.** The frontend never reads the backend repository at build time;
   `npm run openapi:sync` refreshes the copy deliberately.
8. **Token in memory, not in Redux or storage.** Redux holds status and user only, so devtools,
   persistence or logging of the store can't leak the token. `localStorage` and `sessionStorage` are
   never used for authentication.
9. **Mock API only in tests.** Vitest uses MSW (`src/test/msw.ts`); Playwright answers `/api/v1/*`
   in the browser from `e2e/support/mock-api.ts`. Neither is imported by the app, and there is no
   switch that turns a mock on at runtime.
10. **Security headers** are set in `next.config.ts`: nosniff, Referrer-Policy, X-Frame-Options DENY,
    Permissions-Policy, a CSP limited to `frame-ancestors`/`base-uri`/`form-action`/`object-src`,
    and HSTS in production. A full script/style CSP needs per-request nonces (planned for Phase 9).

## Dependencies and deviations

| Item                                                    | Why                                                                                                                              |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| ESLint **9** (not 10)                                   | eslint-config-next 16.5 bundles eslint-plugin-react, jsx-a11y and import, which declare peer ESLint ≤ 9.                         |
| TypeScript **~6.0** (not 7)                             | typescript-eslint and eslint-config-next support < 6.1.                                                                          |
| `overrides.openapi-typescript.typescript = $typescript` | openapi-typescript 7.13 declares a peer of TypeScript 5. Type generation was verified with TS 6.                                 |
| No vite-tsconfig-paths                                  | Vite 8 resolves tsconfig paths natively (`resolve.tsconfigPaths`).                                                               |
| `msw` **3** (dev only)                                  | Vitest only. In v3 the unhandled-request option is `onUnhandledFrame`; tests fail on any request without a handler.              |
| Client-side page guards                                 | See [Authorization](#authorization): the token is in memory, so a missing permission is a client-rendered 403 screen (HTTP 200). |
| `allowScripts: { fsevents: false }`                     | npm 11 install-script allowlist; no package needs install scripts.                                                               |
| `AGENTS.md`, `allowJs`, `esModuleInterop`               | Written by `next dev` (agent rules; required tsconfig values). Kept so the tree stays clean.                                     |
| Fonts via `next/font/google`                            | Self-hosted at build time; **the build needs network access** to download them once.                                             |

## Proxy and client IP

The Next.js rewrite proxy forwards `Cookie`, `Origin` and `x-forwarded-host`, but it sets
`x-forwarded-for` only when the incoming request lacks it. It also passes a client-supplied
`X-Forwarded-For` or `X-Real-IP` through unchanged. This was verified against an echo server.

- **Behind a load balancer or CDN that sets `X-Forwarded-For`** (Vercel, Render): set the backend's
  `TRUST_PROXY` to the number of proxies in front of it, so its rate limits and audit logs see the
  real client IP.
- **`next start` exposed directly:** every request reaches the backend from the Next server's
  address. Use a trusted proxy in front, or call the API cross-origin
  (`NEXT_PUBLIC_API_BASE_URL=https://api…`), so rate limits apply per client.
