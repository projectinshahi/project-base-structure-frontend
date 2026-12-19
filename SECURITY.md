# Security

The backend makes every security decision. This app's job is not to leak anything and not to mislead the user.

## Reporting a problem

Don't open a public issue. Contact the repository owner directly (replace this line with your team's security contact). Describe the steps and the impact; don't include real customer data.

## Rules for everyone

1. **No secrets in this repository or its variables.** Everything named `NEXT_PUBLIC_*` is readable by every visitor, and so is all code in the browser.
2. Hiding a button isn't protection. Every action needs a permission check **in the backend**.
3. Never store tokens in `localStorage`, `sessionStorage`, Redux or a URL.
4. Don't use `dangerouslySetInnerHTML` with data from users or the API. React escapes everything else.
5. Pass redirect targets from the URL through `safeNextPath` (`src/lib/navigation.ts`).
6. Export tables with `exportCsv` (`src/lib/csv.ts`), which defuses spreadsheet formulas.

## Built in

| Area             | Protection                                                                                                                        |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Access token     | Only in the memory of the page, gone on reload. A test checks that it never reaches storage or Redux.                             |
| Refresh token    | An `HttpOnly` cookie that JavaScript can't read, sent only to `/api/v1/auth`                                                      |
| Ending a session | Signing out clears all cached data and signs out the other tabs. A different user signing in never sees the previous user's data. |
| Redirects        | `?next=` accepts only paths on this site                                                                                          |
| Headers          | `nosniff`, no framing, strict referrer, no camera/microphone/location, HTTPS for a year, a basic Content-Security-Policy          |
| Development only | The showcase isn't part of production builds; Redux DevTools are off there                                                        |
| Errors           | Users see a message and a request id, never technical details                                                                     |

## Known limitations

| Limitation                                                                                                                        | What to do when it matters                                                                                                                                                 |
| --------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The Content-Security-Policy doesn't restrict scripts, so it would not stop injected code                                          | Add a nonce-based policy with a Next.js proxy (`node_modules/next/dist/docs/app/guides/content-security-policy.md`). It turns off static rendering, so measure the effect. |
| HTTPS is enforced for a year but not for subdomains                                                                               | Add `includeSubDomains` in `next.config.ts` when **all** your subdomains support HTTPS                                                                                     |
| A page you may not see answers with HTTP status 200 and an "access denied" screen, because only the browser knows who you are     | Nothing to protect: the data is refused by the backend                                                                                                                     |
| When the server can't be reached during sign-out, the session ends in this browser but stays valid on the server until it expires | The app tells the user. "Sign out of all devices" ends it later                                                                                                            |
| Rate limits see the proxy's address in some setups                                                                                | [Proxy and client IP](ARCHITECTURE.md#proxy-and-client-ip)                                                                                                                 |

## If a secret reaches this repository

Replace it at its source first; then it is worthless. Removing it from the latest version isn't enough, because it stays in the Git history. The backend's `SECURITY.md` has the full procedure.

## Dependencies

`npm audit` runs in CI and fails on high and critical findings. Dependabot proposes updates every week. No package may run an install script (`allowScripts` in `package.json`).
