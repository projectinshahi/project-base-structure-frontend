# Developer guide

Day-to-day work in this repository. First time here? Do [NEW_PROJECT_SETUP.md](NEW_PROJECT_SETUP.md) first, or the [quick start](README.md#quick-start) if the project already exists.

## Your first day

1. Run `npm run dev` and look around [/showcase](http://localhost:3000/showcase): search for "table", "date", "confirm". These are your building blocks.
2. Read [how a request travels](ARCHITECTURE.md#request-lifecycle) and the [Category walkthrough](ARCHITECTURE.md#walkthrough-the-category-feature).
3. Open `src/features/categories/` and follow the _Add category_ button from the page to the API call.
4. Change something small, run `npm run verify`, and open a pull request ([GIT_WORKFLOW.md](GIT_WORKFLOW.md)).

## Commands

| Command                                 | What it does                                                       |
| --------------------------------------- | ------------------------------------------------------------------ |
| `npm run setup`                         | Creates or completes `.env.local`. Safe to repeat.                 |
| `npm run dev`                           | Development server on http://localhost:3000, updates as you type   |
| `npm run build`, `npm start`            | Production build, and serving it                                   |
| `npm run lint`                          | ESLint                                                             |
| `npm run format`, `format:check`        | Prettier, which also sorts Tailwind classes                        |
| `npm run typecheck`                     | TypeScript                                                         |
| `npm test`, `npm run test:watch`        | Unit and component tests                                           |
| `npm run test:coverage`                 | The same, with a coverage report                                   |
| `npm run test:e2e`                      | Browser tests ([TESTING.md](TESTING.md#browser-tests))             |
| `npm run verify`                        | format check, lint, types, tests, build. Run it before every push. |
| `npm run openapi:sync -- <path or URL>` | Copies the backend's API document and regenerates the types        |
| `npm run openapi:types`                 | Regenerates the types from the copy in this repository             |

## Common tasks

| Task                               | How                                                                                                                           |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Pull a teammate's changes          | `git pull`, `npm ci`, `npm run setup`                                                                                         |
| Add a page or a feature            | [NEW_MODULE_GUIDE.md](NEW_MODULE_GUIDE.md)                                                                                    |
| The API changed                    | `npm run openapi:sync -- …`; TypeScript then shows every place to adapt                                                       |
| Find a component                   | Search `/showcase`, copy the import and the example                                                                           |
| Build a new reusable component     | Put it in `src/components/shared`, use semantic colors, add it to `src/features/showcase/component-docs.ts`                   |
| Add a shadcn/ui component          | `npx shadcn@latest add <name>`, then compare it with its neighbors: it must use our tokens, and must not bring extra packages |
| Change colors, fonts, logo         | [NEW_PROJECT_SETUP.md](NEW_PROJECT_SETUP.md#part-2-make-it-yours)                                                             |
| Show something only to some people | `<Can permission="orders:update">…</Can>`. The backend must check it too.                                                     |
| Show an API error                  | In forms `handleFormError(form, error, '…')`, elsewhere `toastApiError(error, '…')`                                           |
| Export a table                     | `exportCsv` from `src/lib/csv.ts`                                                                                             |
| Warn about unsaved changes         | `useUnsavedChanges(form.formState.isDirty)`                                                                                   |
| Add an environment variable        | `src/config/env.ts` → `.env.example` → [ENV_SETUP.md](ENV_SETUP.md)                                                           |

## Conventions

- **Where code goes:** `src/app` contains only thin routes. Business code lives in `src/features/<name>`. Everything else is reusable and never imports from `features` (ESLint checks this).
- Server data comes from RTK Query. Don't copy it into Redux or `useState`.
- Colors only through names like `bg-primary` or `text-muted-foreground`; never hex values, never `bg-teal-600`. That keeps dark mode and rebranding working.
- Every input has a label, every icon button an `aria-label`. Use `FormField`; it does most of this.
- Interface text: say what happens ("Send invitation", not "Submit"), in sentence case. More in [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md#writing-for-the-interface).
- Next.js 16 differs from older versions and from many tutorials. The matching documentation is in `node_modules/next/dist/docs/`.

## Debugging

- **An API call fails:** browser developer tools → Network → the request. Its answer contains a `requestId`; search for it in the backend's terminal.
- **State:** the Redux DevTools browser extension works in development.
- **A browser test fails:** `npm run test:e2e -- --ui`, or `npx playwright show-trace test-results/<test>/trace.zip`.

## Working with Claude Code

The repository is prepared for [Claude Code](https://claude.com/claude-code), and works the same without it.

```bash
npm install -g @anthropic-ai/claude-code
cd acme-web && claude
```

| File                    | Purpose                                                                           |
| ----------------------- | --------------------------------------------------------------------------------- |
| `CLAUDE.md`             | Architecture rules and commands. Claude reads it at the start of every session.   |
| `AGENTS.md`             | Written by Next.js: points AI tools to the documentation of the installed version |
| `.claude/settings.json` | Blocks access to `.env` files and keys, and turns on the hooks below              |
| `.claude/hooks/`        | The hook scripts: plain Node, no dependencies                                     |

**Hooks** run automatically at fixed moments:

| When                       | Script                | What it does                                                                             |
| -------------------------- | --------------------- | ---------------------------------------------------------------------------------------- |
| before a file or shell use | `protect-secrets.mjs` | Refuses to read or change `.env`, `.env.*`, `PRIVATE_ENV.md`, keys and certificates      |
| after an edit              | `post-edit.mjs`       | Formats the file with Prettier and runs ESLint on it. Problems go back to Claude to fix. |
| when Claude finishes       | `on-stop.mjs`         | If code changed: type check and the tests related to the changed files                   |

- Claude Code asks you to trust the folder the first time. Read `.claude/` before you agree, as with any repository.
- Turn the formatting and test hooks off for one session with `CLAUDE_HOOKS=off claude`, or for good, only for you, with `{ "env": { "CLAUDE_HOOKS": "off" } }` in `.claude/settings.local.json`. Secret protection stays on.
- Personal settings belong in `.claude/settings.local.json`, which Git ignores.
- The hooks are a safety net, not a security boundary.

Useful first prompts:

- "Show me which existing components I need for an order list with filters."
- "Add a `brands` page following NEW_MODULE_GUIDE.md. The API types are already synced."
- "Run npm run verify and fix what fails."

Review the result as you would a colleague's pull request, and look at it in the browser.
