# Company Frontend Starter

A reusable Next.js frontend foundation for company projects (e-commerce, ERP, CRM, SaaS and admin
dashboards). It ships with a centralized design system, three independent layouts (public website,
authentication and admin dashboard), and reusable form, display, feedback and data-table components.
It also includes the API, state and validation plumbing that business modules build on.

It is a standalone repository. It pairs with `company-backend-starter` through the backend's
OpenAPI document: a committed copy lives in [openapi/openapi.json](openapi/openapi.json), so this
repository installs and builds without the backend being present.

> Status: Phase 6 (authentication and API integration). The UI is tested against MSW and a
> Playwright mock of the API. Testing against the real backend and database is still pending
> (see `TASKS.md` in the workspace).

## Stack

| Concern   | Choice                                                                                       |
| --------- | -------------------------------------------------------------------------------------------- |
| Framework | Next.js 16 (App Router, Turbopack), React 19, TypeScript 6 (strict)                          |
| Styling   | Tailwind CSS 4 (CSS-first tokens), shadcn/ui on Radix UI, Lucide icons, next-themes          |
| Data      | Redux Toolkit + RTK Query, Axios base query                                                  |
| Forms     | React Hook Form + Zod                                                                        |
| Feedback  | Sonner toasts                                                                                |
| Quality   | ESLint 9 (next/core-web-vitals + typescript), Prettier, Vitest + Testing Library, Playwright |
| API types | openapi-typescript, generated from the backend's OpenAPI document                            |

## Quick start

```bash
nvm use                 # Node 24 (.nvmrc); your global default is not changed
npm ci
npm run setup           # creates .env.local from .env.example (only adds missing keys later)
npm run dev             # http://localhost:3000
```

To sign in, run `company-backend-starter` on port 4000 (it needs its own Neon database, migrations
and a seeded admin; see that repository's README). Then set `API_PROXY_TARGET=http://localhost:4000`
in `.env.local`. Without a backend, the public site and the showcase still work. Signed-in pages
then show "Can't reach the server".

| URL                                                                           | What                                                                                                    |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `/`                                                                           | Public website (marketing sample, `features.publicSite`)                                                |
| `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email` | Authentication                                                                                          |
| `/dashboard`                                                                  | Dashboard: user counts, recent activity, notifications, quick actions (by permission)                   |
| `/users`, `/roles`, `/audit-logs`                                             | Administration (need `users:read`, `roles:read`, `audit:read`)                                          |
| `/notifications`, `/profile`, `/settings`                                     | Every signed-in user                                                                                    |
| `/showcase`                                                                   | Component showcase and reference: search, import paths, props, copyable examples (**development only**) |
| `/showcase/admin`                                                             | Admin layout preview with sample navigation, user and notifications (development only)                  |
| `/showcase/auth`                                                              | Authentication layout preview with a sample sign-in form (development only)                             |
| `/forbidden`                                                                  | 403 page (HTTP 403)                                                                                     |

The showcase routes are `*.dev.tsx` files. `next.config.ts` adds that extension only in
development, so production builds do not compile them, and those routes return 404 there.

## Commands

| Command                                 | Does                                                                                                                                                                                                                                              |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run setup`                         | Checks the Node version, creates or completes `.env.local`. Safe to repeat.                                                                                                                                                                       |
| `npm run dev`                           | Development server.                                                                                                                                                                                                                               |
| `npm run build` / `npm start`           | Production build / serve it.                                                                                                                                                                                                                      |
| `npm run lint`                          | ESLint.                                                                                                                                                                                                                                           |
| `npm run format` / `format:check`       | Prettier (with Tailwind class sorting).                                                                                                                                                                                                           |
| `npm run typecheck`                     | `tsc --noEmit`.                                                                                                                                                                                                                                   |
| `npm test` / `test:watch`               | Unit and component tests (Vitest, jsdom).                                                                                                                                                                                                         |
| `npm run test:e2e`                      | Playwright: sign-in, session refresh, permissions, admin flows (against `e2e/support/mock-api.ts`), screenshots at 375/768/1024/1440 in light and dark, overflow, keyboard and dialog checks. Starts `npm run dev` unless one is already running. |
| `npm run verify`                        | format:check → lint → typecheck → test → build. Run before every commit.                                                                                                                                                                          |
| `npm run openapi:sync -- <path or URL>` | Copies the backend's `openapi.json` and regenerates the types.                                                                                                                                                                                    |
| `npm run openapi:types`                 | Regenerates `src/lib/api/schema.d.ts` from the committed document.                                                                                                                                                                                |

Playwright browsers are not installed by `npm ci`. Run `npx playwright install chromium` once,
or use an installed Google Chrome with `PW_CHANNEL=chrome npm run test:e2e`. Screenshots are
written to `e2e/screenshots/`, which git ignores.

## Environment

All variables are optional; the defaults work for local development. See [.env.example](.env.example).

| Variable                           | Default                 | Purpose                                                                                                                                    |
| ---------------------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `NEXT_PUBLIC_APP_URL`              | `http://localhost:3000` | Canonical URL (metadata, sitemap).                                                                                                         |
| `NEXT_PUBLIC_API_BASE_URL`         | `/api/v1`               | Where the browser sends API calls: a same-origin path or an absolute URL.                                                                  |
| `NEXT_PUBLIC_APP_NAME`             | `site.name`             | Per-deployment name override.                                                                                                              |
| `API_PROXY_TARGET`                 | (none)                  | Server-only. Proxies `/api/*` to the backend (e.g. `http://localhost:4000`), keeping cookies first-party.                                  |
| `NEXT_PUBLIC_REGISTRATION_ENABLED` | `true`                  | Shows `/register` and the sign-up link. Match the backend's `AUTH_REGISTRATION_ENABLED`, which is what actually allows or refuses sign-up. |

Values are validated at startup and build time ([src/config/env.ts](src/config/env.ts), [next.config.ts](next.config.ts)).
`NEXT_PUBLIC_*` values are public and inlined at build time: never put secrets in them.

## Project structure

```
src/
  app/                    routes only (thin): route groups (public), (admin), (preview); error, 404, 403
  features/               business modules: own components, API endpoints, schemas
    auth/                 sign-in, sign-up, password reset, email verification
    account/              profile, avatar, password, theme, sessions
    dashboard/            dashboard sections (API data only)
    users/, roles/        user management; roles and permissions
    notifications/        bell, list, mark as read
    audit-logs/           audit log list and details
    marketing/            sample public-site content (removable)
    showcase/             development-only component showcase and reference
  components/
    auth/                 AuthGuard, GuestGuard, Can, RequirePermission, AccessDenied
    ui/                   design-system primitives (shadcn/ui, restyled to the tokens)
    shared/               composed reusable components (FormField, DataTable, FileUpload, states…)
    layouts/              public/, auth/, admin/, error/ — independent of each other
  config/                 site (brand, SEO), navigation, theme, fonts, features, formats, env
  constants/              routes, storage keys
  hooks/                  generic hooks
  lib/                    utilities: format, files, navigation, csv, phone; api/ (client, errors,
                          types, schema); auth/session.ts (token in memory, refresh); forms/
  providers/              Redux, theme, tooltip and toast providers
  store/                  Redux store and the RTK Query API (endpoints are injected per feature)
  styles/                 theme.css (design tokens) and globals.css (Tailwind mapping)
  types/                  shared types
  validation/             shared Zod field schemas (mirror the backend rules)
  test/                   test setup, MSW server, fixtures, render helper (tests only)
e2e/                      Playwright specs; support/mock-api.ts (tests only)
openapi/                  committed copy of the backend OpenAPI document
scripts/                  setup and OpenAPI sync
```

ESLint enforces the boundary: `components`, `lib`, `hooks` and `config` may not import from
`features`, so the foundation never depends on business code.

## Using one layout only

Each layout lives in its own folder and is mounted by one route-group layout:

- **Admin only:** delete `src/app/(public)`, `src/features/marketing` and `components/layouts/public`,
  set `features.publicSite` to `false`, and move the dashboard to `/` if you want it there.
- **Public website only:** delete `src/app/(admin)`, `src/features/dashboard` and `components/layouts/admin`,
  and remove `adminNavigation`.
- **No sign-up:** set `NEXT_PUBLIC_REGISTRATION_ENABLED=false` (and the backend's
  `AUTH_REGISTRATION_ENABLED=false`).

## Removing sample content

Sample data and copy are kept out of the reusable code:

| What                        | Where                                        | Remove by                                                                   |
| --------------------------- | -------------------------------------------- | --------------------------------------------------------------------------- |
| Marketing site copy         | `src/features/marketing`, `src/app/(public)` | Deleting both and setting `features.publicSite` to `false`                  |
| Showcase sample rows        | `src/features/showcase/demo-data.ts`         | Deleting `src/features/showcase` and `src/app/(preview)` (development only) |
| Test users, roles and so on | `src/test/fixtures.ts`, `e2e/support`        | Tests only; never imported by the app                                       |

The dashboard has no sample numbers: every figure comes from the API.

## Testing

- **Unit and component tests** (`npm test`) mock the network with MSW: `setupMockServer()` and
  `api(path)` from `src/test/msw.ts`, plus fixtures shaped like the OpenAPI schemas. Any request
  without a handler fails the test.
- **Browser tests** (`npm run test:e2e`) run the real app. `e2e/support/mock-api.ts` answers
  `/api/v1/*` inside the browser with the backend's envelopes, bearer-token checks and permission
  rules. Tests can expire tokens, revoke the session or take the "backend" offline.
- Neither replaces testing against the real backend and a real database. That is still pending.

## Further reading

- [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md): tokens, typography, components, and the branding guide.
- [ARCHITECTURE.md](ARCHITECTURE.md): structure, data flow, decisions and deviations.
