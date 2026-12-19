# Environment setup

How to configure this app: what each variable does, where its value comes from, and what happens when it is missing.

**There are no secrets here and nothing is required.** The defaults work for local development with the backend starter on port 4000. Database, email, storage and JWT settings belong to the backend; see its `ENV_SETUP.md`.

## Contents

- [How configuration works](#how-configuration-works)
- [First-time setup](#first-time-setup)
- [Variable reference](#variable-reference)
- Guides: [connecting the backend](#guide-connecting-the-backend) · [CORS](#guide-cors) · [sign-up](#guide-sign-up-and-email-verification) · [feature flags](#guide-feature-flags) · [testing environment](#guide-testing-environment)
- [What belongs to the backend](#what-belongs-to-the-backend)
- [Private notes: PRIVATE_ENV.md](#private-notes-private_envmd)

## How configuration works

| File           | In Git | Purpose                                                                             |
| -------------- | ------ | ----------------------------------------------------------------------------------- |
| `.env.example` | yes    | Template. `npm run setup` copies it to `.env.local`.                                |
| `.env.local`   | **no** | Your local values. Read by `npm run dev` and `npm run build`.                       |
| _(no file)_    | —      | Production. Set variables in the hosting platform ([DEPLOYMENT.md](DEPLOYMENT.md)). |

Two rules explain most surprises:

1. **`NEXT_PUBLIC_*` values are public.** They are written into the JavaScript that every visitor downloads. Never put a secret in one.
2. **All values are fixed when the app is built**, including `API_PROXY_TARGET`. Changing one on the server has no effect until you build again. In development, restart `npm run dev`.

The public values are checked in `src/config/env.ts`; a wrong one stops the build and names the variable.

## First-time setup

```bash
npm run setup
```

It checks your Node version and creates `.env.local`. Run it again at any time: it only adds missing variables and never changes or prints existing ones.

## Variable reference

| Variable                           | Required                                         | Default / example                | What it does                                                                                       | Where to get it                                         | Development → production                            | If missing or wrong                                                                                                                    |
| ---------------------------------- | ------------------------------------------------ | -------------------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `API_PROXY_TARGET`                 | in practice, unless the API is on another origin | `http://localhost:4000`          | Server-only. Next.js forwards `/api/*` to this address. Used by every page that needs data.        | The backend's address, without `/api`                   | `http://localhost:4000` → `https://api.example.com` | Missing → `/api` answers 404 and signed-in pages say "Can't reach the server"; the build prints a warning. Not a URL → the build stops |
| `NEXT_PUBLIC_API_BASE_URL`         | no                                               | `/api/v1`                        | Where the browser sends API calls: a path on this site, or a full URL for an API on another origin | You choose the topology                                 | Usually the same                                    | Wrong → every API call fails                                                                                                           |
| `NEXT_PUBLIC_APP_URL`              | no                                               | `http://localhost:3000`          | This site's public address: canonical links, social previews, sitemap                              | Your domain                                             | Local URL → `https://app.example.com`               | Missing in production → links in search results and previews point to localhost                                                        |
| `NEXT_PUBLIC_APP_NAME`             | no                                               | _(empty)_ → `src/config/site.ts` | Overrides the app name for one deployment, for example "Acme (staging)"                            | You choose it                                           | Use it to mark staging                              | The name from `site.ts` is shown                                                                                                       |
| `NEXT_PUBLIC_REGISTRATION_ENABLED` | no                                               | `true`                           | Shows or hides the sign-up page and its links                                                      | Same value as the backend's `AUTH_REGISTRATION_ENABLED` | Internal tools: `false` in both                     | `true` here but off in the backend → people fill in the form and get an error                                                          |

Only for browser tests, set in the terminal and never in a file:

| Variable       | Example                 | What it does                                                        |
| -------------- | ----------------------- | ------------------------------------------------------------------- |
| `E2E_BASE_URL` | `http://localhost:3001` | Test a server that is already running, instead of starting one      |
| `PW_CHANNEL`   | `chrome`                | Use the installed Google Chrome instead of Playwright's own browser |

## Guide: connecting the backend

**Default: one origin.** The browser calls `/api/v1/...` on this site and Next.js forwards the call.

```ini
NEXT_PUBLIC_API_BASE_URL=/api/v1
API_PROXY_TARGET=http://localhost:4000
```

The refresh cookie stays first-party and CORS isn't involved. In the backend, `FRONTEND_URL` must be this site's address, exactly as in the browser.

**Alternative: the browser calls the API directly**, for example on `api.example.com`:

```ini
NEXT_PUBLIC_API_BASE_URL=https://api.example.com/api/v1
API_PROXY_TARGET=
```

[DEPLOYMENT.md](DEPLOYMENT.md#topologies) compares the two.

**Check the connection** with both apps running:

```bash
curl -i http://localhost:3000/api/v1/auth/me     # 401 with "UNAUTHENTICATED" = connected
```

## Guide: CORS

With the default there is no CORS. If the browser calls the API directly, the backend must allow this site's origin through `FRONTEND_URL` or `CORS_ORIGINS`. Even with the default, the backend checks the origin of refresh and sign-out requests, so a second address for the same site (such as a preview deployment) has to be listed too.

## Guide: sign-up and email verification

| You want                      | Frontend                                 | Backend                                                      |
| ----------------------------- | ---------------------------------------- | ------------------------------------------------------------ |
| Open sign-up                  | `NEXT_PUBLIC_REGISTRATION_ENABLED=true`  | `AUTH_REGISTRATION_ENABLED=true`                             |
| Invited users only            | `NEXT_PUBLIC_REGISTRATION_ENABLED=false` | `AUTH_REGISTRATION_ENABLED=false`                            |
| Verified email before sign-in | nothing                                  | `AUTH_EMAIL_VERIFICATION=required` and a working mail driver |

The backend decides; this setting only shows or hides the page.

## Guide: feature flags

In `src/config/features.ts`. Change the value and rebuild.

| Flag            | Default                 | Off means                                        |
| --------------- | ----------------------- | ------------------------------------------------ |
| `publicSite`    | `true`                  | `/` goes straight to the dashboard               |
| `registration`  | from the variable above | No sign-up page                                  |
| `notifications` | `true`                  | No bell in the header                            |
| `themeSwitcher` | `true`                  | No light/dark switch; the system setting is used |
| `showcase`      | development only        | The component showcase is hidden from the menu   |

## Guide: testing environment

`npm test` and `npm run test:e2e` need no configuration, no backend and no database: both answer API calls themselves ([TESTING.md](TESTING.md)).

## What belongs to the backend

Set these in the backend's `.env`, never here: Neon PostgreSQL and Prisma (`DATABASE_URL`, `DIRECT_URL`), JWT and session lifetimes, cookies and CORS, SMTP and Mailpit, AWS S3 and Cloudinary, upload limits, background jobs, Swagger. Its `ENV_SETUP.md` has a guide for each.

## Private notes: PRIVATE_ENV.md

For temporary notes about this project's configuration you can create `PRIVATE_ENV.md` in the project root. Git ignores it (`git check-ignore PRIVATE_ENV.md` prints the name). Note **where** a value is stored, not the value itself.
