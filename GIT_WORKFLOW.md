# Git workflow

Short-lived branches, small pull requests, `main` always deployable.

## A change from start to finish

```bash
git switch main && git pull
git switch -c feat/order-page        # 1. branch
# … work, commit in small steps …
npm run verify                         # 2. check
git push -u origin feat/order-page   # 3. push and open a pull request
```

4. CI must be green and one person approves.
5. **Squash and merge.** The pull-request title becomes the commit on `main`.
6. Delete the branch.

## Names

| Branch          | For                                  |
| --------------- | ------------------------------------ |
| `feat/<topic>`  | a feature                            |
| `fix/<topic>`   | a bug fix                            |
| `chore/<topic>` | dependencies, tooling, documentation |

Commits and pull-request titles follow [Conventional Commits](https://www.conventionalcommits.org): `type(scope): what changes`, in the imperative.

```
feat(orders): add the order list
fix(auth): keep the session when the server is briefly unreachable
docs: explain the preview deployments
```

Types: `feat`, `fix`, `refactor`, `perf`, `test`, `docs`, `chore`, `ci`.

## Before you push

- [ ] `npm run verify` passes
- [ ] The backend changed → `npm run openapi:sync -- <path or URL>`, and both files are committed
- [ ] Visible change → checked at phone width, in dark mode and with the keyboard; `npm run test:e2e` passes
- [ ] New variable → `.env.example` and `ENV_SETUP.md`
- [ ] `git diff --staged` shows no secrets, no `.env`, no unrelated changes

## Rules

- Never commit `.env` files, keys, dumps or real customer data. `.gitignore` covers the usual names; check anyway.
- Never force-push `main`.
- Commit `package-lock.json` together with `package.json`.
- A secret reached Git? Deleting the file isn't enough. **Replace the secret first**, then see [SECURITY.md](SECURITY.md#if-a-secret-reaches-this-repository).

## Two repositories

Backend and frontend are versioned separately. For a change that needs both:

1. Merge and deploy the **backend** first, in a way the old frontend still works with (add fields, don't rename them).
2. In the frontend, run `openapi:sync` and merge the change.
3. Remove old fields in a later backend release.

## GitHub settings

**Settings → Rules → Rulesets** for `main`: require a pull request with one approval, require the status checks `verify`, `e2e` and `secrets`, block force pushes and deletion.

**Settings → Code security:** turn on Dependabot alerts and, if your plan includes them, secret scanning and push protection.

**Settings → General:** for the starter itself, tick **Template repository**. In projects made from it, leave it off.

## Getting starter updates into an existing project

A repository created from a template has no link to it. To take over a later fix, add the starter as a second remote and pick the commit:

```bash
git remote add starter https://github.com/projectinshahi/project-base-structure-frontend.git
git fetch starter
git cherry-pick <commit>
```
