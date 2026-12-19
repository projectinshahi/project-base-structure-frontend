# CLAUDE.md

@AGENTS.md

Frontend starter: Next.js 16 (App Router), React 19, TypeScript strict, Tailwind CSS 4, shadcn/ui on Radix, Redux Toolkit with RTK Query, React Hook Form with Zod, Vitest, Playwright. The backend is a separate repository; its API types are generated from `openapi/openapi.json`.

## Commands

- `npm run verify`: format check, lint, types, tests, build. Must pass before you call work done.
- One test file: `npx vitest run <path>`
- Browser tests: `npm run test:e2e -- <name>` (no backend needed)
- After the backend's API changed: `npm run openapi:sync -- <path or URL>`

## Architecture rules

- `src/app` contains thin routes only. Business code goes in `src/features/<name>/`.
- `components`, `lib`, `hooks` and `config` never import from `features` (ESLint checks this).
- API calls: RTK Query endpoints injected with `api.injectEndpoints` in `features/<name>/<name>.api.ts`. Never call axios or fetch from a component.
- Response types come from `Schema<'Name'>`. Never write them by hand and never edit `src/lib/api/schema.d.ts`.
- Tokens stay in `src/lib/auth/session.ts`. Never put them in Redux, storage or a URL.
- `Can`, `usePermissions` and `RequirePermission` only decide what is shown. The backend must enforce the same permission.
- Addresses come from `src/constants/routes.ts`, menus from `src/config/navigation.ts`, brand texts from `src/config/site.ts`.

## Building UI

- Reuse before you build: `src/components/shared` (DataTable, FormField, ConfirmDialog, DataState, PageHeader, FileUpload, …), then `src/components/ui`. `src/features/showcase/component-docs.ts` lists them with examples.
- Semantic colors only (`bg-card`, `text-muted-foreground`). No hex values, no Tailwind palette colors.
- Every data view handles loading, empty and error. Every input uses `FormField`.
- Must work at 375 px, in dark mode and with the keyboard.
- Keep the existing visual design; see `docs/DESIGN_SYSTEM.md`, including how to word interface text.

## Creating a feature

Follow `NEW_MODULE_GUIDE.md`, with `src/features/categories/` as the model. Test the form, the backend's field errors and the permission.

## Coding standards

- Smallest change that works. No new dependency without asking.
- No `any`, no unused code. Comments say why, not what.
- Mocks exist only in `src/test` and `e2e/support`. The app never contains a mock API or a way around sign-in.

## Safety

- Never read, print or edit `.env.local`, `PRIVATE_ENV.md`, keys or certificates. Hooks enforce this.
- Never put a secret in a `NEXT_PUBLIC_*` variable.
- Don't commit, push or deploy unless asked.
- If something couldn't be run (for example, the real backend), say so. Never report it as passed.
