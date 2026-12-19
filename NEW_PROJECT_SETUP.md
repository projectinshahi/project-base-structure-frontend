# New project setup

From the GitHub templates to a running, rebranded project.

- [Part 1: set up, step by step](#part-1-set-up-step-by-step) (steps 1–16)
- [Part 2: make it yours](#part-2-make-it-yours): name, logo, colors, fonts, navigation, features
- [Part 3: remove what you don't need](#part-3-remove-what-you-dont-need): Category, showcase, marketing page
- [Checklist before the first release](#checklist-before-the-first-release)

A project has two repositories: this one (**WEB**) and the backend (**API**). Commands are marked with the folder they run in. The backend's `NEW_PROJECT_SETUP.md` has the same steps with more detail about the database; if you have done them there, go to [Part 2](#part-2-make-it-yours).

You need: [Git](https://git-scm.com), [nvm](https://github.com/nvm-sh/nvm), access to the templates on GitHub, and a free [Neon](https://neon.com) account for the backend's database.

> **Only want to look at the interface?** Do steps 3–5 here, run `npm run dev`, and open http://localhost:3000/showcase. It works without a backend.

## Part 1: set up, step by step

### 1. Create two repositories from the templates

On GitHub, open [project-base-structure-frontend](https://github.com/projectinshahi/project-base-structure-frontend) → **Use this template → Create a new repository**, name it for example `acme-web`, and make it private. Do the same with [project-base-structure-backend](https://github.com/projectinshahi/project-base-structure-backend) (`acme-api`). A 404 page means your account has no access yet; ask the owner of the repositories.

**No "Use this template" button?** The template option isn't switched on yet. Create two empty private repositories on GitHub and start from copies without the old history:

```bash
mkdir acme && cd acme
git clone https://github.com/projectinshahi/project-base-structure-backend.git acme-api
git clone https://github.com/projectinshahi/project-base-structure-frontend.git acme-web
for app in acme-api acme-web; do
  (cd $app && rm -rf .git && git init -b main && git add . &&
    git commit -m "chore: start from the company starter" &&
    git remote add origin https://github.com/<your-org>/$app.git && git push -u origin main)
done
```

Then continue with step 3.

### 2. Clone both, side by side

```bash
mkdir acme && cd acme
git clone https://github.com/<your-org>/acme-api.git
git clone https://github.com/<your-org>/acme-web.git
```

### 3. Select the Node version

```bash
cd acme-web        # WEB
nvm install        # the version in .nvmrc (Node 24)
nvm use
node -v            # expected: v24.…
```

Repeat `nvm use` in every new terminal, in both folders. On Windows, run all commands in Git Bash, and use `nvm install 24` and `nvm use 24`: nvm-windows doesn't read `.nvmrc`.

### 4. Install the dependencies

```bash
npm ci                                   # WEB
cd ../acme-api && nvm use && npm ci      # API
```

**Expected:** both end without errors.

### 5. Run the setup scripts

```bash
npm run setup -- --name=acme-api         # API: creates .env, generates the JWT secret, asks a few questions
cd ../acme-web && npm run setup          # WEB: creates .env.local
```

**Expected (WEB):** `✔ Created .env.local from .env.example`.

### 6. Check the configuration

| File              | Check                                                                           |
| ----------------- | ------------------------------------------------------------------------------- |
| WEB: `.env.local` | `API_PROXY_TARGET=http://localhost:4000`, `NEXT_PUBLIC_API_BASE_URL=/api/v1`    |
| API: `.env`       | `APP_NAME`, `FRONTEND_URL=http://localhost:3000`, `JWT_ACCESS_SECRET` filled in |

Every variable: [ENV_SETUP.md](ENV_SETUP.md) here and in the backend.

### 7. Create and connect a Neon database

In the Neon console create a project and a branch named `dev`. Under **Connect**, copy the string **with** connection pooling into `DATABASE_URL` and the one **without** into `DIRECT_URL`, in the backend's `.env`. End both with `?sslmode=verify-full`.

```bash
npm run db:migrate:status                # API. Expected: two migrations not applied yet
```

### 8. Create the tables

```bash
npm run db:migrate:deploy                # API. Expected: "All migrations have been successfully applied."
```

### 9. Fill in the basics

```bash
npm run db:seed                          # API. Expected: "Seed completed"
```

It creates the permissions, the roles `admin` and `user`, and sample categories.

### 10. Create the first administrator

If you gave an administrator email in step 5, the account exists and its password is `SEED_ADMIN_PASSWORD` in the backend's `.env`. Otherwise set `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` (12 or more characters) there and run `npm run db:seed` again. After you have signed in, empty **both** variables; with only one of them set, every later seed stops with an error.

### 11. Start both apps

```bash
npm run dev                              # API, first terminal  → http://localhost:4000
npm run dev                              # WEB, second terminal → http://localhost:3000
```

**Expected:** the API logs `… listening on …:4000`; the web app prints `Ready`.

### 12. Open the API documentation

http://localhost:4000/api/docs shows every endpoint (Swagger UI).

### 13. Check that frontend and backend talk to each other

```bash
curl -i http://localhost:3000/api/v1/auth/me
```

**Expected:** `401` with `"code":"UNAUTHENTICATED"`. The answer came from the API through this app. `404` means `API_PROXY_TARGET` isn't set; `500` means the API isn't running.

### 14. Test signing in

1. Sign in at http://localhost:3000/login as the administrator. **Expected:** the dashboard, with Categories, Users, Roles and Audit log in the menu.
2. Reload. **Expected:** still signed in.
3. Add, edit and delete a category. **Expected:** the list updates each time, and the audit log shows three entries.
4. Invite a user, open the link from the API's terminal in a private window, and set a password. **Expected:** that user sees no Users, Roles or Audit log, and no Add button.
5. Sign out. **Expected:** `/dashboard` sends you to the sign-in page.

### 15. Run the checks and the production build

```bash
npm run verify                           # WEB and API
npx playwright install chromium          # WEB, once
npm run test:e2e                         # WEB
npm run build && npm start               # WEB: the production build; stop "npm run dev" first
```

**Expected:** everything passes.

### 16. If something goes wrong

Look up the message in [TROUBLESHOOTING.md](TROUBLESHOOTING.md), here for anything in the browser, in the backend for startup, database and email.

## Part 2: make it yours

Keep `npm run dev` running and `/showcase` open while you do this: changes appear at once, in light and dark.

### Name and company

In [src/config/site.ts](src/config/site.ts) change `name`, `companyName`, `description`, `supportEmail`, `seo.keywords` and `seo.locale`. Then change `name` in `package.json`, run `npm install --package-lock-only`, and edit the title of `README.md`. The name in emails is the backend's `APP_NAME`.

### Logo and favicon

| What                                     | Replace                                                                                            |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Square mark (menu, collapsed sidebar)    | `public/brand/mark.svg`                                                                            |
| Favicon                                  | `src/app/icon.svg`                                                                                 |
| A complete logo instead of mark and name | Put the files in `public/brand/` and set `logo.full` in `site.ts`, with a light and a dark version |

### Colors

In [src/styles/theme.css](src/styles/theme.css), change the _Brand_ block, once under `:root` (light) and once under `.dark`:

| Token                  | Meaning                                                                 |
| ---------------------- | ----------------------------------------------------------------------- |
| `--primary`            | Main brand color: buttons, links, active menu item                      |
| `--primary-foreground` | Text on top of it                                                       |
| `--primary-soft`       | Very light tint (very dark in dark mode) for selected items             |
| `--ring`               | Focus outline; usually the same as `--primary`. In the _Neutrals_ block |
| `--signal`             | Small warm accent: counters, unread dots                                |
| `--signal-foreground`  | Text on top of it                                                       |

Then run `npm test`. It **fails if text becomes too hard to read**, in either theme. Components never contain colors of their own, so nothing else changes.

### Fonts, corners, formats

- Fonts: swap the three families in [src/config/fonts.ts](src/config/fonts.ts).
- Corners: `--radius` in `theme.css`.
- Light or dark at first visit: `defaultTheme` in [src/config/theme.ts](src/config/theme.ts).
- Language of dates and numbers, time zone, currency, page size: [src/config/formats.ts](src/config/formats.ts).

More in [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md).

### Navigation

[src/config/navigation.ts](src/config/navigation.ts) holds the public menu, the sidebar and the account menu. One entry:

```ts
{ title: 'Orders', href: routes.orders, icon: ShoppingCart, permission: 'orders:read' },
```

Import the icon from `lucide-react`. Add the address to [src/constants/routes.ts](src/constants/routes.ts). `permission` hides the entry from people who lack it.

### Features

Switches: [ENV_SETUP.md → Feature flags](ENV_SETUP.md#guide-feature-flags). Sign-up and email verification: [the guide there](ENV_SETUP.md#guide-sign-up-and-email-verification).

### Roles, pages, components

- **Roles:** in the app under **Roles**. New permissions are declared in the backend.
- **Pages and features:** [NEW_MODULE_GUIDE.md](NEW_MODULE_GUIDE.md).
- **Existing components:** search `/showcase` by name or task, and copy the import and the example.

## Part 3: remove what you don't need

Each removal is independent. Commit before you start. Afterwards stop the development server and run:

```bash
rm -rf .next        # the old build cache still refers to the deleted pages
npm run format
npm run verify
```

### Remove the sample module

Keep Category until you have built your first own feature from it.

1. Delete the code:

   ```bash
   rm -r src/features/categories "src/app/(admin)/categories" e2e/categories.spec.ts
   ```

2. Delete the lines that mention it. This command lists them:

   ```bash
   grep -rniE "categor|sample module" src e2e --include="*.ts" --include="*.tsx" --exclude=schema.d.ts
   ```

   | File                       | Delete                                                                      |
   | -------------------------- | --------------------------------------------------------------------------- |
   | `src/constants/routes.ts`  | the `categories` line                                                       |
   | `src/config/navigation.ts` | the whole `Content` group, and `Tags` in the import                         |
   | `src/store/api.ts`         | `'Category'` in `tagTypes`                                                  |
   | `e2e/visual.spec.ts`       | the `categories` line                                                       |
   | `e2e/support/mock-api.ts`  | the `categories:` permission line and the two blocks marked `Sample module` |

3. After removing it from the backend too, update the API types:

   ```bash
   npm run openapi:sync -- ../acme-api/openapi/openapi.json
   ```

### Remove the showcase

It never reaches production, so you can also keep it.

1. Delete the code:

   ```bash
   rm -r src/features/showcase "src/app/(preview)" e2e/showcase.spec.ts
   ```

2. Delete the `Development` group and the `Blocks` import in `src/config/navigation.ts`, the three `showcase` lines in `src/constants/routes.ts`, the three showcase lines and the `if (p.name === 'showcase' …)` block in `e2e/visual.spec.ts`, and `'/showcase'` in `src/app/robots.ts`.

### Replace or remove the marketing page

- **No public site** (internal tool): set `publicSite: false` in `src/config/features.ts`. `/` then opens the dashboard.
- **Your own page:** write it in `src/app/(public)/page.tsx`, delete `src/features/marketing`, and adjust `publicNavigation`. Keep a page at `/`, because the error pages link to it.

**In both cases**, change the browser tests that expect the sample page: the `public site` tests in `e2e/interactions.spec.ts` and the `home` line in `e2e/visual.spec.ts`. Delete them without a public site; adapt them to your own page. Otherwise `npm run test:e2e` and CI fail.

With `publicSite: false` you may also delete the sample content: remove `src/features/marketing` and reduce `src/app/(public)/page.tsx` to

```tsx
import { redirect } from 'next/navigation';
import { routes } from '@/constants/routes';

export default function HomePage() {
  redirect(routes.dashboard);
}
```

### Other sample data

There is none. The dashboard shows only numbers from the API. `src/test/fixtures.ts` and `e2e/support/mock-api.ts` are used by tests only.

## Checklist before the first release

- [ ] Name, logo, favicon, colors and support email are yours; `npm test` confirms the contrast
- [ ] The marketing page and the sample module are replaced or removed
- [ ] `NEXT_PUBLIC_APP_URL` is the real address
- [ ] Sign-up is switched the same way in both repositories
- [ ] The app was tried on a phone, in dark mode and with the keyboard only
- [ ] Steps 13 and 14 were repeated against the deployed backend
- [ ] The backend's own checklist is done
