# apps/web — Frontend agent rules

You are working in the Frontend domain of component-marketplace. Repo-wide rules
live in the root `AGENTS.md` (+ `docs/ENGINEERING.md`, `CONTRIBUTING.md`); this
file adds Frontend-specific scope only. Frontend owner: @DaoDungVan.

## Scope

- READ anything in the repo. EDIT only `apps/web/**`.
- Do NOT edit `apps/api/**`, `packages/db/**`, or `packages/shared/**` to make
  your feature pass. Found a bug outside this domain? Report it in the task/PR —
  the code owner fixes it.
- Root configs (`package.json`, `bun.lock`, CI, compose): coordinate in the task
  before touching them; never edit silently.

## Boundaries (CI-enforced: `bun run boundary`)

- Never import `@marketplace/db`, `apps/api`, or backend source files. The web
  app talks to the backend ONLY through its public HTTP API
  (`NEXT_PUBLIC_API_URL`).
- Allowed internal dependency: `@marketplace/shared` (types, validation, DTOs)
  — import by package specifier, never by a relative path into `packages/`.
- Do not hand-roll request/response types that already exist in
  `@marketplace/shared`; if they are missing, ask for them there instead of
  creating a second conflicting version.

## Contracts & mocks

- Before integrating an API, the contract (types + validation) is agreed in
  `packages/shared` first. While the backend is not ready, use mock fixtures
  (e.g. `apps/web/mocks/`) that stay aligned with that contract.

## Quality gates (all required before declaring "done")

- `bun run --cwd apps/web typecheck`
- `bun run lint` (repo-wide Biome)
- `bun test` and `bun run build:web`
- Docker runtime smoke (`docker compose up -d --build`) when runtime/UI
  behavior changed.

## Project structure & data architecture (added 2026-10-24)

Feature-based layout. Group by feature and follow the size limits in
`docs/ENGINEERING.md` § "Cấu trúc thư mục và kích thước file" (200 lines per
source file, 10 source files per folder; `components/ui/` stays flat):

| Path | Holds |
|---|---|
| `app/` | routes, layouts, pages (Server Components by default) |
| `app/globals.css` | design tokens in the Tailwind v4 `@theme` block; the dark theme overrides the same names under `:root[data-theme="dark"]` (`lib/theme.ts` selects it) |
| `components/ui/` | tiny presentational primitives (badge, card) |
| `components/layout/` | site shell and logo; `nav/` header, search and session; `footer/` footer; `theme/` light and dark switch |
| `components/home/` | home page only; `hero/` hero text and backdrop, `sections/` the sections below it |
| `components/auth/` | auth layout pieces; `forms/` auth forms and social buttons, `showcase/` the dark panel |
| `components/catalog/` | catalog card and skeleton; `demo/` live demo, popup bench and knobs |
| `components/effects/` | decorative effects shared by more than one area (bubbles, pressable dots) |
| `features/<name>/` | feature data layer — `<name>-source.ts` = the ONLY data access point of a feature |
| `lib/api-client.ts` | typed HTTP client + per-runtime base URL (`API_URL_INTERNAL` binding on the server, `NEXT_PUBLIC_API_URL` in the browser, same-origin `/api` default per root `vercel.json` rewrites) |
| `lib/gsap.ts` | GSAP entry `useGsapScope` — client islands only, scoped `gsap.context` auto-revert cleanup, reduced-motion enforced; onboarding guide: `apps/web/README.md` |
| `README.md` | newcomer onboarding — stack versions, structure, data flow & envs, animation pattern, known gotchas |
| `mocks/` | fixtures mirroring the proposed shared contract |

Data rule: pages fetch ONLY through `getCatalogSource()` /
`features/catalog/catalog-source.ts` — hydrating from `mocks/` directly, or
calling `lib/api-client` from components, is a review blocker. Data-source
mode = env `API_MODE` (`mock` default | `live`), so swapping to the HTTP
adapter is config, not a rewrite. The catalog DTO shapes mirror the contract
proposal awaiting Long's review in `packages/shared` — the moment it lands,
imports move there and the local copies are deleted.

Dependency policy: Tailwind v4 is the styling system. **GSAP is the approved
animation stack** (owner decision — installed `^3.15.0`): use it ONLY through
`lib/gsap.ts` (`useGsapScope`) inside client islands, and the entrance guide
`apps/web/README.md` § Animation. Do not add other animation stacks
(framer-motion/Motion), state stores, UX/UI kits (shadcn/ui), or Storybook
without a task that proves the use case.

## Shared client state (added 2026-11-15)

- When two or more client components need the same data (for example, the
  session for the desktop and mobile nav), fetch it once in a `'use client'`
  provider placed in the nearest shared parent, and expose it through a hook.
  Reference: `components/layout/nav/nav-session.tsx`.
- Do not let sibling components each call the same data source on mount.
- The hook must throw when used outside its provider. Fail loudly instead of
  returning empty data.
- State with a single consumer stays local (`useState`). Do not add a provider
  for one component.
- Exported provider and hook functions carry JSDoc with `@param`, `@returns`
  and `@throws`, matching `nav-session.tsx`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
