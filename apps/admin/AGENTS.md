# apps/admin — Admin app rules

The admin console, its own Next.js app on its own domain (issue #518). Repo-wide
rules live in the root `AGENTS.md`; the UI rules in `apps/web/AGENTS.md` (data
source, GSAP, both languages) apply here too. Owner: @NguyenTuMinhLong.

## Scope

- Pages have no `/admin` prefix: `/`, `/components`, `/users`, `/control-room`,
  `/login`.
- Never import from another app (CI-enforced: `bun run boundary`). Shared code
  comes from `@marketplace/web-kit` and `@marketplace/shared`.
- `/control-room` needs write access to the GitHub repository on top of the admin
  role; the API checks it with the GitHub account the person connects on that page.
- `/control-room` only talks to `/api/admin/control-room*`. GitHub and Vercel secrets
  stay in the API. A release still needs a required reviewer, who approves here or on GitHub
  (`docs/DEPLOYMENT.md`, "Control Room"). To set it up, or when it does not connect, follow
  `docs/CONTROL_ROOM_SETUP.md`.
- The API decides who is an admin (`adminGuard`). The gate here only explains it.
- Buttons and tabs follow `can(role, permission)` from `@marketplace/shared`. The users
  page shows "Manage" and "Change log" to a super admin only (issue #559).
- Text goes in `i18n/messages/`, vi and en.

## Host and API

- The browser only calls `/api/*` on this app's own domain, so the session cookie
  belongs to it. The host forwards the calls: `vercel.json` on Vercel, a reverse
  proxy elsewhere. Do not set `NEXT_PUBLIC_API_URL` outside local development.
- Keep the code free of hard-coded domains and Vercel-only APIs. The marketplace
  address is only in `vercel.json` and the environment.
- The API must list this domain in `AUTH_TRUSTED_ORIGINS`, never in `CORS_ORIGINS`
  (see `apps/api/AUTH.md`).
- Sign-in is email and password. Google and GitHub return to the marketplace
  domain, so their session cannot reach this one.

| Variable          | Production       | Local default           | Read         |
| ----------------- | ---------------- | ----------------------- | ------------ |
| `API_MODE`        | must be `live`   | `mock` (sample data)    | build, run   |
| `MARKETPLACE_URL` | required, origin | `http://localhost:3000` | each request |

## Run locally

- `bun run dev:admin` opens port 3001 with sample data.
- Against a local API: `API_MODE=live NEXT_PUBLIC_API_URL=http://localhost:4000 bun run dev:admin`,
  and start the API with `CORS_ORIGINS=http://localhost:3000,http://localhost:3001`.

## Quality gates

- `bun run --cwd apps/admin typecheck`, `bun run lint`, `bun test`, `bun run build:admin`

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
