# Adding a New Component (3-Step Pipeline)

New components live in **one single source of truth** under `packages/registry/src/<slug>/` so you do not need to duplicate code or hand-wire static `/runtime/<slug>/page.tsx` routes in `apps/web`.

## Step 1 — Author the portable component & `meta.json`

Create `packages/registry/src/<slug>/` containing:

1. **Component source (`.tsx` and optional `.css`)**:
   - Portable React component with English default labels and optional `labels?: Partial<...>` prop.
   - Optional `theme?: 'dark' | 'light'` and `autoplayTick?: number` props (passed automatically by `CraftRuntimeHost`).
   - Do **not** import from `apps/web/**` (no `useMessages()`, no app-internal hooks).
   - Shared helpers (`createFrameLoop`, `prefersReducedMotion`, `playTactileClick`) come from `../_shared/<helper>` and are declared in `registryDependencies` (`@luva/frame-loop`, `@luva/tactile-click`).
   - Never use `<form>` or `type="submit"` inside runtime components (production DemoBench iframes run with `sandbox="allow-scripts"`).
2. **`meta.json`** (validated by `packages/registry/src/web-meta.ts`):
   - Bilingual `summary` (`vi` and `en`), `knobs`, optional `autoplay`, `frame.maxWidth`, and bilingual `labels` (`vi` / `en`).

## Step 2 — Register in `packages/registry/registry.json`

Append one entry to `packages/registry/registry.json` with `slug`, `name`, `description`, `category`, `tags`, `accessTier` (`free` or `pro`), `latestVersion` (`1.0.0`), `entry`, `exportName`, `dependencies`, and `registryDependencies`.

## Step 3 — Generate web wiring & package the API release

Run:

```sh
bun run registry:codegen
bun scripts/registry-release.ts <slug> 1.0.0
```

What these two commands automate:

- `bun run registry:codegen` regenerates `apps/web/features/craft/generated/registry-index.ts` and `apps/web/i18n/messages/craft/generated-labels.ts`. The dynamic route `apps/web/app/[lang]/runtime/[slug]/page.tsx` (`generateStaticParams`) and `apps/web/i18n/line-parity.ts` pick up the new slug automatically.
- `bun scripts/registry-release.ts <slug> 1.0.0` rewrites `../_shared/*` imports to `@/lib/luva/*`, checks declared dependencies, verifies the bundle with `Bun.build`, and emits the immutable snapshot + SHA-256 `release.json` under `apps/api/registry/<slug>/1.0.0/`.
- No SQL is needed. The production release runs `bun run registry:sync`, which adds the components and releases the database does not have yet. It never edits an existing component row, changes a published release or lowers `latestVersion`. For a new version, raise `latestVersion` and package it again. Run the same command with a local `DATABASE_URL` to try a component locally.

## Security & verification

- Pro component source stays gated by `apps/api` (`GET /registry/:slug` and `GET /r/:slug.json` require an active Pro subscription or admin role); public web bundles never expose Pro raw `.tsx` source code.
- Before opening a PR, run `bun run verify` (`lint`, `boundary`, `typecheck`, `test`, `build`). `scripts/registry-codegen.test.ts` fails if generated files drift from `packages/registry/`.
