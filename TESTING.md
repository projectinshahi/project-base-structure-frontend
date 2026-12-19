# Testing

| Kind                   | Command            | Needs                         | Answers                                                                |
| ---------------------- | ------------------ | ----------------------------- | ---------------------------------------------------------------------- |
| Unit and component     | `npm test`         | nothing                       | Do functions, forms, tables and the session logic behave correctly?    |
| Browser                | `npm run test:e2e` | a browser, installed once     | Do whole flows work? Does every page fit every screen, light and dark? |
| Everything but browser | `npm run verify`   | internet access for the fonts | May I push?                                                            |

None of them needs the backend or a database.

## Unit and component tests

Vitest with Testing Library, next to the code as `*.test.ts(x)`.

```bash
npm test                                  # all
npm run test:watch                        # re-run on change
npm run test:coverage                     # report in coverage/index.html; fails below the floor
npx vitest run src/features/users         # one folder
npx vitest run -t "duplicate email"       # by name
```

API calls are answered by [MSW](https://mswjs.io): `setupMockServer()` and `api(path)` from `src/test/msw.ts`, with sample data from `src/test/fixtures.ts`. A request without a handler fails the test. Start from `src/features/categories/categories.test.tsx`.

The coverage number leaves out the browser tests, which are what covers most admin pages. The floor is set in `vitest.config.mts`.

## Browser tests

```bash
npx playwright install chromium           # once
npm run test:e2e                          # all; several minutes
npm run test:e2e -- categories            # one file
npm run test:e2e -- --ui                  # watch and debug
PW_CHANNEL=chrome npm run test:e2e        # use the installed Chrome
```

They start `npm run dev`, or use it if it is already running.

| File                   | Covers                                                                                                                |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `app.spec.ts`          | Sign-in, reload, token renewal, several tabs, backend outage, permissions, users, roles, settings                     |
| `interactions.spec.ts` | Public site, theme, keyboard, status pages                                                                            |
| `visual.spec.ts`       | Every page at four widths, light and dark: no sideways scrolling; screenshots in `e2e/screenshots` for you to look at |
| `showcase.spec.ts`     | The component showcase (removable)                                                                                    |
| `categories.spec.ts`   | ★ sample module (removable)                                                                                           |

`e2e/support/mock-api.ts` plays the backend inside the test browser: same answers, token checks and permission rules. The app itself contains no mock and no switch to turn one on.

On a slow or busy computer use fewer workers: `npm run test:e2e -- --workers=2`.

## What these tests can't tell you

They check this app against a **copy** of the backend's rules. Before a release, also try the real thing: steps 13 and 14 of [NEW_PROJECT_SETUP.md](NEW_PROJECT_SETUP.md#13-check-that-frontend-and-backend-talk-to-each-other).

> **Status in this starter:** the app has **not been tested against the real backend with a database**, because none has been connected yet.

## What to test in a new feature

- the form sends the right data, and shows the backend's message at the right field;
- buttons are hidden without the permission;
- loading, empty and error states;
- one browser test for the most important flow.

## Continuous integration

`.github/workflows/ci.yml` runs on every pull request and on `main`:

| Job       | Steps                                                                                                                     |
| --------- | ------------------------------------------------------------------------------------------------------------------------- |
| `verify`  | install, format, lint, types, tests with coverage, build, API types match `openapi.json`, `npm audit` (high and critical) |
| `e2e`     | all browser tests; on failure, download `playwright-traces` and open it with `npx playwright show-trace <file>`           |
| `secrets` | scans the whole Git history for credentials                                                                               |

## Verification by another developer

Ask someone who did not write the template to follow [NEW_PROJECT_SETUP.md](NEW_PROJECT_SETUP.md) alone and note where they got stuck. The backend's `TESTING.md` has a form for it.
