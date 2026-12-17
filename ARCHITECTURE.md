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

## Request and data flow (Phase 6 fills in the endpoints)

```
component → RTK Query endpoint (injected per feature into store/api.ts)
          → axiosBaseQuery → axios client (baseURL = NEXT_PUBLIC_API_BASE_URL, withCredentials)
          → /api/v1/... same origin → next.config rewrites → API_PROXY_TARGET (backend)
errors    → normalizeApiError → { status, code, message, fieldErrors, requestId }
          → forms: setError(field) · views: <DataState>/<ErrorState requestId onRetry>
types     → openapi/openapi.json (committed copy) → openapi-typescript → src/lib/api/schema.d.ts
          → Schema<'User'>, Schema<'Role'>…
```

The same-origin proxy is the default. It keeps the backend's refresh cookie first-party and needs no
CORS. For an API on another origin, set `NEXT_PUBLIC_API_BASE_URL` to its absolute URL and leave
`API_PROXY_TARGET` empty; the backend's CORS allowlist must then include this app.

## Routing

| Group       | Layout                                                                              | Routes                                                                                          |
| ----------- | ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `(public)`  | `PublicLayout`                                                                      | `/`                                                                                             |
| `(admin)`   | `AdminShell` (sidebar state read from a cookie on the server, so there is no flash) | `/dashboard`, `/showcase`*                                                                      |
| `(preview)` | none (each page mounts its own layout)                                              | `/showcase/admin/[[...section]]`_, `/showcase/auth`_                                            |
| root        | `ErrorPage`                                                                         | `not-found.tsx` (404), `forbidden.tsx` (403 via `forbidden()`), `error.tsx`, `global-error.tsx` |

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
5. **Real 403s.** `experimental.authInterrupts` enables `forbidden()`, which renders
   `app/forbidden.tsx` with HTTP 403. `/forbidden` is a stable redirect target that calls it.
6. **Development-only showcase.** `*.dev.tsx` page files plus the `features.showcase` flag (which
   hides its navigation entry). Production builds do not contain the routes.
7. **Committed OpenAPI copy.** The frontend never reads the backend repository at build time;
   `npm run openapi:sync` refreshes the copy deliberately.
8. **Security headers** are set in `next.config.ts`: nosniff, Referrer-Policy, X-Frame-Options DENY,
   Permissions-Policy, a CSP limited to `frame-ancestors`/`base-uri`/`form-action`/`object-src`,
   and HSTS in production. A full script/style CSP needs per-request nonces (planned for Phase 9).

## Dependencies and deviations

| Item                                                    | Why                                                                                                            |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| ESLint **9** (not 10)                                   | eslint-config-next 16.5 bundles eslint-plugin-react, jsx-a11y and import, which declare peer ESLint ≤ 9.       |
| TypeScript **~6.0** (not 7)                             | typescript-eslint and eslint-config-next support < 6.1.                                                        |
| `overrides.openapi-typescript.typescript = $typescript` | openapi-typescript 7.13 declares a peer of TypeScript 5. Type generation was verified with TS 6.               |
| No vite-tsconfig-paths                                  | Vite 8 resolves tsconfig paths natively (`resolve.tsconfigPaths`).                                             |
| No MSW / mock server                                    | Nothing calls the API yet (Phase 6). The showcase's simulated table server lives in the showcase feature only. |
| `allowScripts: { fsevents: false }`                     | npm 11 install-script allowlist; no package needs install scripts.                                             |
| `AGENTS.md`, `allowJs`, `esModuleInterop`               | Written by `next dev` (agent rules; required tsconfig values). Kept so the tree stays clean.                   |
| Fonts via `next/font/google`                            | Self-hosted at build time; **the build needs network access** to download them once.                           |
