# Company Frontend Starter

A reusable web app to start new projects from: **Next.js 16, React 19, TypeScript, Tailwind CSS 4, shadcn/ui, Redux Toolkit**.

You get a design system you can rebrand in one file, a public site, sign-in pages and an admin area with users, roles, notifications and audit log, plus the tables, forms and dialogs to build your own pages. It works with [the backend starter](https://github.com/projectinshahi/project-base-structure-backend).

> **Status.** Unit, component and browser tests and the production build are verified **against a mock of the API**. The app has **not been tested against the real backend with a database yet** ([TESTING.md](TESTING.md#what-these-tests-cant-tell-you)).

## Start here

| I want to…                             | Read                                                                              |
| -------------------------------------- | --------------------------------------------------------------------------------- |
| start a new project from this template | [NEW_PROJECT_SETUP.md](NEW_PROJECT_SETUP.md)                                      |
| work on an existing project            | [Quick start](#quick-start), then [DEVELOPER_GUIDE.md](DEVELOPER_GUIDE.md)        |
| change name, logo and colors           | [NEW_PROJECT_SETUP.md → Make it yours](NEW_PROJECT_SETUP.md#part-2-make-it-yours) |
| understand how it works                | [ARCHITECTURE.md](ARCHITECTURE.md)                                                |
| add a page or feature                  | [NEW_MODULE_GUIDE.md](NEW_MODULE_GUIDE.md)                                        |
| fix an error message                   | [TROUBLESHOOTING.md](TROUBLESHOOTING.md)                                          |

## Quick start

You need Node 24 ([nvm](https://github.com/nvm-sh/nvm) recommended).

```bash
nvm install && nvm use    # Node 24, from .nvmrc
npm ci
npm run setup             # creates .env.local
npm run dev               # http://localhost:3000
```

The public page and the component showcase at http://localhost:3000/showcase work right away. To **sign in**, also run [the backend starter](https://github.com/projectinshahi/project-base-structure-backend) on port 4000 with a database; see its README.

The commands you use every day are in [DEVELOPER_GUIDE.md](DEVELOPER_GUIDE.md#commands). Run `npm run verify` before every push.

## What's inside

| Address                                                                       | What                                                                                        |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `/`                                                                           | Public page (sample text, replace or switch off)                                            |
| `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email` | Accounts                                                                                    |
| `/dashboard`                                                                  | Figures, recent activity and quick actions, depending on permissions                        |
| `/users`, `/roles`, `/audit-logs`                                             | Administration                                                                              |
| `/notifications`, `/profile`, `/settings`                                     | For everyone signed in                                                                      |
| `/categories`                                                                 | ★ Sample feature to copy from, then [remove](NEW_PROJECT_SETUP.md#remove-the-sample-module) |
| `/showcase`                                                                   | Every component with examples to copy (development only, not part of production builds)     |

## Documentation

| Guide                                          | Content                                                               |
| ---------------------------------------------- | --------------------------------------------------------------------- |
| [NEW_PROJECT_SETUP.md](NEW_PROJECT_SETUP.md)   | Template to running project in 16 steps; rebranding; removing samples |
| [ENV_SETUP.md](ENV_SETUP.md)                   | Every environment variable and feature switch                         |
| [DEVELOPER_GUIDE.md](DEVELOPER_GUIDE.md)       | Commands, common tasks, conventions, Claude Code                      |
| [NEW_MODULE_GUIDE.md](NEW_MODULE_GUIDE.md)     | Adding pages and features                                             |
| [ARCHITECTURE.md](ARCHITECTURE.md)             | Structure, data flow, session, decisions                              |
| [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) | Colors, type, components, wording                                     |
| [TESTING.md](TESTING.md)                       | Component and browser tests, CI                                       |
| [DEPLOYMENT.md](DEPLOYMENT.md)                 | Vercel, rollback                                                      |
| [GIT_WORKFLOW.md](GIT_WORKFLOW.md)             | Branches, commits, pull requests                                      |
| [SECURITY.md](SECURITY.md)                     | Protections and known limitations                                     |
| [TROUBLESHOOTING.md](TROUBLESHOOTING.md)       | Error messages and fixes                                              |
| [CLAUDE.md](CLAUDE.md)                         | Rules for Claude Code                                                 |
