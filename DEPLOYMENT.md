# Deployment

The documented setup is **Vercel** for this app and **Render** for the backend. Any host that runs Node 24 works too.

> The starter has never been deployed. Treat the first deployment as a test of this page.

## Topologies

|                         | A. Through this app (default)                                                       | B. Directly, on a subdomain                                                         |
| ----------------------- | ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Browser calls           | `https://app.example.com/api/…`, forwarded by Next.js                               | `https://api.example.com/api/…`                                                     |
| Settings here           | `API_PROXY_TARGET=https://api.example.com`                                          | `NEXT_PUBLIC_API_BASE_URL=https://api.example.com/api/v1`, `API_PROXY_TARGET` empty |
| Settings in the backend | `FRONTEND_URL=https://app.example.com`                                              | the same                                                                            |
| Good                    | No CORS; works without a domain of your own                                         | The backend sees the visitor's real IP address; one step less per request           |
| Watch out               | IP-based rate limits are less exact: [details](ARCHITECTURE.md#proxy-and-client-ip) | Both must be subdomains of **one** domain, or browsers may block the cookie         |

## Vercel

Deploy the backend first; you need its address.

1. Push the repository to GitHub, with CI green.
2. Vercel → **Add New → Project** → import it. Next.js is detected; no `vercel.json` is needed, and the Node version comes from `package.json`.
3. Set the variables under **Settings → Environment Variables**, for _Production_:

   | Variable                           | Value                     |
   | ---------------------------------- | ------------------------- |
   | `API_PROXY_TARGET`                 | `https://api.example.com` |
   | `NEXT_PUBLIC_APP_URL`              | `https://app.example.com` |
   | `NEXT_PUBLIC_REGISTRATION_ENABLED` | same as the backend       |

4. Deploy, then add your domain under **Settings → Domains**.
5. In the backend, set `FRONTEND_URL` to the final address and restart it.

**A changed variable needs a new deployment.** All values, including `API_PROXY_TARGET`, are fixed during the build.

### Check

- [ ] `curl -i https://app.example.com/api/v1/auth/me` answers `401` with `UNAUTHENTICATED`
- [ ] Sign in, reload, sign out
- [ ] Request a password reset and follow the link in the email
- [ ] Upload an avatar and the largest file you allow (hosts have their own size limits)
- [ ] `/showcase` answers 404
- [ ] The page source shows your domain in the canonical link, not localhost

### Preview deployments

Vercel gives every pull request its own address. Pages work there, but **staying signed in doesn't**: the backend refuses refresh requests from addresses it doesn't know. Point previews at a staging backend and add a fixed preview domain to its `CORS_ORIGINS`. Never connect previews to production data.

### CI and deployment

Vercel builds as soon as you push, without waiting for GitHub Actions. Protect `main` with required checks ([GIT_WORKFLOW.md](GIT_WORKFLOW.md#github-settings)), so only tested code gets there.

## Rollback

Vercel → **Deployments** → the last good one → **Instant Rollback** (or **Promote to Production**). It takes seconds, and the old build keeps the variables it was built with. Then revert the commit on `main`.

If backend and frontend changed together: roll back the frontend first. The backend must keep supporting the previous frontend for one release ([why](GIT_WORKFLOW.md#two-repositories)).

## Any other host

```bash
npm ci
npm run build      # the variables must be set now; needs internet access once, for the fonts
npm start          # port 3000; another one with: npm start -- -p 8080
```

Put HTTPS and a reverse proxy in front. The proxy must set `X-Forwarded-For`; see [Proxy and client IP](ARCHITECTURE.md#proxy-and-client-ip).
