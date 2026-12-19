# Architecture

How this app is put together, why, and where to find things. New here? Read [Request lifecycle](#request-lifecycle) and the [Category walkthrough](#walkthrough-the-category-feature) first.

## Contents

- [Principles](#principles)
- [Folders and responsibilities](#folders-and-responsibilities)
- [Request lifecycle](#request-lifecycle)
- [Walkthrough: the Category feature](#walkthrough-the-category-feature)
- [State: Redux Toolkit and RTK Query](#state-redux-toolkit-and-rtk-query)
- [Sign-in and session](#sign-in-and-session)
- [Roles and permissions](#roles-and-permissions)
- [Forms and validation](#forms-and-validation)
- [Errors](#errors)
- [Reusable components](#reusable-components)
- [Files and notifications](#files-and-notifications)
- [Routing](#routing)
- [Decisions](#decisions) · [Dependencies](#dependencies-and-deviations) · [Proxy and client IP](#proxy-and-client-ip)

## Principles

- **Foundation and features are separate.** `components`, `lib`, `hooks`, `config`, `store`, `styles` and `validation` know nothing about your business. Business code lives in `features/<name>`. ESLint stops the foundation from importing features.
- **Routes are thin.** Files in `src/app` choose a layout, set the page title and render a feature component.
- **Configuration over code.** Brand, menus, switches and formats live in `src/config`, colors in `src/styles/theme.css`.
- **The backend owns the data.** It filters, sorts, pages, validates and authorizes. This app shows the result.
- **Few dependencies.** A dependency must replace substantial code or belong to the agreed stack.

## Folders and responsibilities

```
src/
  app/                    routes: (public), (auth), (admin), (preview); error, 404 and 403 pages
  features/               business code: pages, dialogs, API endpoints, schemas
    auth/                 sign-in, sign-up, password reset, email verification
    account/              profile, avatar, password, theme, sessions
    dashboard/            dashboard sections (API data only)
    users/  roles/        user administration; roles and permissions
    notifications/        bell, list, mark as read
    audit-logs/           audit log
    categories/           ★ sample feature (removable)
    marketing/            sample public page (replaceable)
    showcase/             development-only component reference (removable)
  components/
    ui/                   basic elements (shadcn/ui in our design): Button, Input, Dialog, …
    shared/               larger building blocks: DataTable, FormField, FileUpload, ConfirmDialog, …
    auth/                 AuthGuard, GuestGuard, Can, RequirePermission
    layouts/              public, auth, admin and error layouts, independent of each other
  config/                 site (brand), navigation, features, theme, fonts, formats, env
  constants/              addresses, storage keys
  hooks/                  useAuth, usePermissions, useDebouncedValue, useUnsavedChanges, …
  lib/                    api/ (client, errors, types), auth/session, forms/, formatting, CSV, files
  providers/              Redux, session, theme, toasts
  store/                  Redux store, the RTK Query API, session status
  styles/                 theme.css (colors and sizes), globals.css
  validation/             shared Zod rules (mirror the backend)
  test/                   test server, sample data (tests only)
e2e/                      browser tests; support/mock-api.ts plays the backend
openapi/                  copy of the backend's API document
```

## Request lifecycle

```mermaid
sequenceDiagram
    participant C as Component
    participant Q as RTK Query
    participant X as API client (axios)
    participant N as Next.js rewrite
    participant B as Backend
    C->>Q: useListCategoriesQuery({ page, q, sort })
    Q->>X: GET /api/v1/categories (if not cached)
    X->>X: add Authorization: Bearer token
    X->>N: same origin
    N->>B: forwarded to API_PROXY_TARGET
    B-->>X: { success, data, meta }
    alt 401, token expired
        X->>B: POST /auth/refresh (cookie), once for all waiting requests
        X->>B: repeat the request once
    end
    X-->>Q: data, or a normalized error
    Q-->>C: data, isLoading, error
```

The types in between come from the backend: `openapi/openapi.json` → `npm run openapi:types` → `src/lib/api/schema.d.ts` → `Schema<'Category'>`.

Using one origin keeps the refresh cookie first-party and avoids CORS. Calling an API on another origin is possible too ([DEPLOYMENT.md](DEPLOYMENT.md#topologies)).

## Walkthrough: the Category feature

| Step | File                                                 | What happens when someone adds a category                                                     |
| ---- | ---------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| 1    | `config/navigation.ts`, `constants/routes.ts`        | The menu shows _Categories_ to people with `categories:read`                                  |
| 2    | `app/(admin)/categories/page.tsx`                    | `AuthGuard` (from the layout) requires sign-in, `RequirePermission` the permission            |
| 3    | `features/categories/components/categories-page.tsx` | `useDataTableState` holds search, filters, sorting and page; `DataTable` shows the result     |
| 4    | same file                                            | `<Can permission="categories:create">` shows the _Add category_ button                        |
| 5    | `category-dialog.tsx`                                | React Hook Form checks the input with the Zod schema                                          |
| 6    | `categories.api.ts`                                  | `createCategory` sends `POST /categories` and marks the list as outdated, so it reloads       |
| 7    | backend                                              | Checks token, permission and input again, saves, writes the audit log                         |
| 8    | `category-dialog.tsx`                                | Success: toast and close. Name taken (`409`): `handleFormError` puts the message under _Name_ |

The backend's half of the story is in its own `ARCHITECTURE.md`. To build your own feature, follow [NEW_MODULE_GUIDE.md](NEW_MODULE_GUIDE.md).

## State: Redux Toolkit and RTK Query

| Kind of state               | Where it lives                                                            |
| --------------------------- | ------------------------------------------------------------------------- |
| Data from the server        | RTK Query cache. `store/api.ts` is the base; features add endpoints to it |
| Who is signed in            | Redux, `store/auth-slice.ts`: status and user, **never the token**        |
| The access token            | A variable in `lib/auth/session.ts`                                       |
| Table search, sorting, page | `useDataTableState` in the page                                           |
| Form input                  | React Hook Form                                                           |
| Open dialogs and similar    | `useState`                                                                |

**Tags** keep lists fresh: a query _provides_ `Category`, a mutation _invalidates_ it, and RTK Query reloads whatever is on screen. The whole cache is cleared when a session ends or another user signs in.

## Sign-in and session

The backend issues a 15-minute access token and a refresh token in a cookie that JavaScript can't read.

```mermaid
stateDiagram-v2
    [*] --> idle
    idle --> restoring: protected page opens
    restoring --> authenticated: refresh succeeded
    restoring --> anonymous: no valid session
    restoring --> unavailable: server not reachable
    unavailable --> restoring: Try again
    anonymous --> authenticated: sign in
    authenticated --> anonymous: sign out, expired, deactivated
```

| Piece                                       | Where                                                                    |
| ------------------------------------------- | ------------------------------------------------------------------------ |
| Access token, refresh, sign-out, other tabs | [src/lib/auth/session.ts](src/lib/auth/session.ts)                       |
| Retry after 401, reaction to 403            | [src/lib/api/client.ts](src/lib/api/client.ts)                           |
| Session events → Redux, clearing the cache  | [src/providers/session-provider.tsx](src/providers/session-provider.tsx) |
| Guards and permission components            | [src/components/auth](src/components/auth)                               |

1. **Sign in.** The token stays in a variable; the user goes to Redux. A test checks that the token never reaches Redux, `localStorage` or `sessionStorage`.
2. **Reload.** The variable is gone, so the first protected page calls `/auth/refresh`, which works through the cookie. Public pages never call it.
3. **Expired token.** The first `401` starts one refresh. All other requests wait for it, even in other tabs (Web Locks), and are then repeated once.
4. **Only a clear "no" ends a session:** `401` on refresh, or `403 ACCOUNT_DISABLED`. The person sees "Your session expired" and returns to the same page after signing in. Offline, `429` and server errors **never** sign anyone out; the page offers _Try again_.
5. **403 on a request.** `ACCOUNT_DISABLED` and `EMAIL_NOT_VERIFIED` end the session with an explanation. Any other `403` reloads the user's permissions, so menus catch up with changes by an administrator.
6. **Sign out.** The local session always ends. If the server didn't confirm, the app says so, because the session stays valid there until it expires.
7. **Other tabs.** Signing out signs out every tab. Signing in restores the other tabs, and if it is another user, their cached data is cleared first. A refresh that finishes after the session has changed is ignored.
8. **Return address.** `?next=` accepts only paths on this site (`safeNextPath`).

## Roles and permissions

The backend checks every request. Here, permissions only decide what people **see**:

- menu entries with a `permission` are hidden without it;
- `<Can permission="users:create">` hides a button; `usePermissions().can(…)` is the same in code;
- `<RequirePermission>` around a page shows "access denied" instead.

Because the token exists only in the browser, the server can't know your permissions while rendering, so this screen has HTTP status 200. `forbidden()` gives a real 403 where a server-side check is possible.

## Forms and validation

```
Zod schema ─► useForm({ resolver: zodResolver(schema) }) ─► FormField ─► submit ─► mutation
                                                                ▲                     │
                                              handleFormError ──┴──── error details ◄─┘
```

- Rules live in a Zod schema next to the form; shared ones are in `src/validation/common.ts`. They **mirror** the backend to give quick feedback. The backend checks again.
- `FormField` connects label, hint, error and screen-reader attributes.
- `handleFormError` puts the backend's field errors at the fields and shows anything else as a toast.
- `useUnsavedChanges` warns before leaving with unsaved input.

## Errors

`normalizeApiError` turns every failure into `{ status, code, message, fieldErrors, requestId }`.

| Where                | Shown with                                                                    |
| -------------------- | ----------------------------------------------------------------------------- |
| In a form            | `handleFormError`                                                             |
| After a button click | `toastApiError`                                                               |
| Loading a view       | `DataTable`, `DataState` or `ErrorState`, with _Try again_ and the request id |
| A crash in the page  | `app/error.tsx`, `app/global-error.tsx`                                       |

## Reusable components

| You need                          | Use                                                                                          |
| --------------------------------- | -------------------------------------------------------------------------------------------- |
| A list of records                 | `DataTable` + `useDataTableState`                                                            |
| Loading → error → empty → content | `DataState`                                                                                  |
| Inputs                            | `FormField` with `Input`, `Select`, `DatePicker`, `MultiSelect`, `PhoneInput`, `OtpInput`, … |
| Files and images                  | `FileUpload`, `ImageUpload`                                                                  |
| "Are you sure?"                   | `ConfirmDialog`                                                                              |
| Page title and buttons            | `PageHeader`                                                                                 |
| Key figures                       | `StatCard`                                                                                   |

`/showcase` (with `npm run dev`) shows them all with properties and copyable examples. Design rules: [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md).

## Files and notifications

- **Uploads** go through the API (`FileUpload`, `ImageUpload`), which checks and stores them. The avatar in `features/account` is the working example. File addresses in answers are relative to the API's origin.
- **Notifications** are loaded by `features/notifications` and shown in the bell and on their own page. The backend creates them with `notify()` and can send them by email as well.
- **Background jobs and the audit log** run in the backend. `features/audit-logs` shows the log.

## Routing

| Group       | Layout                                                                         | Routes                                                                                                             |
| ----------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| `(public)`  | `PublicLayout`                                                                 | `/`                                                                                                                |
| `(auth)`    | `AuthLayout`; `GuestGuard` on login, register and forgot-password              | `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`                                      |
| `(admin)`   | `AuthGuard` + `AdminShell` (sidebar state from a cookie, so there is no flash) | `/dashboard`, `/categories` (sample), `/users`, `/roles`, `/audit-logs`, `/notifications`, `/profile`, `/settings` |
| `(preview)` | none (each page mounts its own layout, no sign-in)                             | `/showcase`\*, `/showcase/admin/[[...section]]`\*, `/showcase/auth`\*                                              |
| root        | `ErrorPage`                                                                    | `not-found.tsx` (404), `forbidden.tsx` (403 via `forbidden()`), `error.tsx`, `global-error.tsx`                    |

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
   browser (see [Authorization](#roles-and-permissions)).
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
    and HSTS in production. A full script/style CSP needs per-request nonces, which turn off static rendering; see [SECURITY.md](SECURITY.md#known-limitations).

## Dependencies and deviations

| Item                                                    | Why                                                                                                                                      |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| ESLint **9** (not 10)                                   | eslint-config-next 16.5 bundles eslint-plugin-react, jsx-a11y and import, which declare peer ESLint ≤ 9.                                 |
| TypeScript **~6.0** (not 7)                             | typescript-eslint and eslint-config-next support < 6.1.                                                                                  |
| `overrides.openapi-typescript.typescript = $typescript` | openapi-typescript 7.13 declares a peer of TypeScript 5. Type generation was verified with TS 6.                                         |
| No vite-tsconfig-paths                                  | Vite 8 resolves tsconfig paths natively (`resolve.tsconfigPaths`).                                                                       |
| `msw` **3** (dev only)                                  | Vitest only. In v3 the unhandled-request option is `onUnhandledFrame`; tests fail on any request without a handler.                      |
| Client-side page guards                                 | See [Authorization](#roles-and-permissions): the token is in memory, so a missing permission is a client-rendered 403 screen (HTTP 200). |
| `allowScripts: { fsevents: false }`                     | npm 11 install-script allowlist; no package needs install scripts.                                                                       |
| `AGENTS.md`, `allowJs`, `esModuleInterop`               | Written by `next dev` (agent rules; required tsconfig values). Kept so the tree stays clean.                                             |
| Fonts via `next/font/google`                            | Self-hosted at build time; **the build needs network access** to download them once.                                                     |

## Proxy and client IP

The Next.js rewrite proxy forwards `Cookie`, `Origin` and `x-forwarded-host`, but it sets
`x-forwarded-for` only when the incoming request lacks it. It also passes a client-supplied
`X-Forwarded-For` or `X-Real-IP` through unchanged. This was verified against an echo server.

- **Behind a load balancer or CDN that sets `X-Forwarded-For`** (Vercel, Render): set the backend's
  `TRUST_PROXY` to the number of proxies in front of it, so its rate limits and audit logs see the
  real client IP. The backend's `DEPLOYMENT.md` lists the values and how to check them.
- **`next start` exposed directly:** every request reaches the backend from the Next server's
  address. Use a trusted proxy in front, or call the API cross-origin
  (`NEXT_PUBLIC_API_BASE_URL=https://api…`), so rate limits apply per client.
