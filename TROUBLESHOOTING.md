# Troubleshooting

For startup, database and email problems of the API, see the backend's `TROUBLESHOOTING.md`.

## Installing, starting, building

| Message or symptom                                    | Cause                                         | Fix                                                                                                     |
| ----------------------------------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `npm warn EBADENGINE`, odd syntax errors              | Wrong Node version                            | `nvm use` in this terminal; `node -v` must say 24                                                       |
| `npm ci can only install packages when … are in sync` | `package.json` changed without the lockfile   | `npm install`, then commit `package-lock.json`                                                          |
| `Port 3000 is in use`                                 | Another program or an old dev server          | `lsof -i :3000` shows it. Or `npm run dev -- -p 3001`; then change the backend's `FRONTEND_URL` as well |
| `Invalid environment variables:`                      | Wrong value in `.env.local`                   | Fix the listed variable ([ENV_SETUP.md](ENV_SETUP.md))                                                  |
| `API_PROXY_TARGET must be an http(s) URL`             | `http://` is missing                          | `API_PROXY_TARGET=http://localhost:4000`                                                                |
| Warning: `API_PROXY_TARGET is not set for this build` | The variable was missing **during the build** | Set it and build again; fine if you only test the build                                                 |
| The build can't download fonts                        | The build needs internet access once          | Connect, or use local fonts with `next/font/local` in `src/config/fonts.ts`                             |
| I changed `.env.local` and nothing happens            | Values are fixed at start and at build        | Restart `npm run dev`; for production, build again                                                      |
| Strange errors after changing branches                | Old build cache                               | Stop the server, `rm -rf .next`, start again                                                            |
| `/showcase` answers 404                               | It exists only in development                 | `npm run dev`                                                                                           |

## Signing in and talking to the API

| Message or symptom                                         | Cause                                                           | Fix                                                                                                                             |
| ---------------------------------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| "Can't reach the server"                                   | The API isn't running, has no database, or the address is wrong | `curl -i http://localhost:3000/api/v1/auth/me`: `404` → set `API_PROXY_TARGET`; `500` → start the API; `503` → its database     |
| Signed out after every reload                              | The refresh cookie isn't stored, or the refresh is refused      | Open `http://localhost:3000`, not `127.0.0.1`. Look at `/auth/refresh` in the Network tab: `403` → the backend's `FRONTEND_URL` |
| "Your session expired" right after signing in              | As above, or the computer's clock is wrong                      | As above; set the clock automatically                                                                                           |
| CORS error in the console                                  | The browser calls the API directly                              | Use the default (`NEXT_PUBLIC_API_BASE_URL=/api/v1`), or allow this origin in the backend                                       |
| A menu item or button is missing                           | Your role lacks the permission                                  | **Roles** in the app. Newly added permissions need `npm run db:seed` in the backend                                             |
| "You don't have access" although the role was just changed | The page shows the old permissions                              | Reload                                                                                                                          |
| Sign-up page answers 404                                   | `NEXT_PUBLIC_REGISTRATION_ENABLED=false`                        | Change it in both repositories ([guide](ENV_SETUP.md#guide-sign-up-and-email-verification))                                     |
| "Too many requests"                                        | Rate limit of the API                                           | Wait 15 minutes, or restart the API locally                                                                                     |

## Types, tests, tools

| Message or symptom                                | Cause                                                            | Fix                                                                                  |
| ------------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| TypeScript errors after `openapi:sync`            | The API changed                                                  | That is the purpose: adapt the marked places                                         |
| `is not an OpenAPI document`                      | Wrong file or address                                            | Use the backend's `openapi/openapi.json`, or `…/api/docs/openapi.json` while it runs |
| `Foundation code must not import feature modules` | `components`, `lib`, `hooks` or `config` imports from `features` | Move the code, or pass the data in as a prop                                         |
| `theme.test.ts` fails after a color change        | Text is too hard to read                                         | Make the color darker or lighter until the test passes                               |
| `Executable doesn't exist` (Playwright)           | The test browser isn't installed                                 | `npx playwright install chromium`, or `PW_CHANNEL=chrome`                            |
| Browser tests time out                            | The computer is busy; the dev server compiles                    | `npm run test:e2e -- --workers=2`, and close other programs                          |
| `AGENTS.md` changes by itself                     | `next dev` maintains it                                          | Commit the change                                                                    |
| Claude Code: `Blocked: … may contain secrets`     | The secret-protection hook                                       | Intended. Edit the file yourself                                                     |
