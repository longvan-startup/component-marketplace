# Adding a New Component (Automated Pipeline)

New components live in **one single source of truth** under `packages/registry/src/<slug>/` so you do not need to duplicate code, hand-draw CSS card posters, or manually wire `/runtime/<slug>` or `/showcase/<slug>` routes in `apps/web`.

## Step 1 — Author the portable component & `meta.json`

Before writing code, read [`packages/registry/AGENTS.md`](../packages/registry/AGENTS.md) and `.agents/skills/component-craft/SKILL.md`. Limit PRs to **1–2 new components**; if adding multiple, run each component in its own isolated subagent/session with contrasting `design.archetype` and `design.previewTheme` so context does not bleed across items.

Create `packages/registry/src/<slug>/` containing:

1. **Component source (`.tsx` and optional `<slug>.css`)**:
   - Portable React component with English default labels and optional `labels?: Partial<...>` prop.
   - Optional `theme?: 'dark' | 'light'` and `autoplayTick?: number` props (passed automatically by `CraftRuntimeHost`).
   - **Pure object, no demo-chrome sandwich:** render only the real UI artifact consumers embed. Never bake top tracked-out `ALL-CAPS` mono eyebrows, decorative `01/02/03` numbering, middle-dot separators, corner `Sound: On` pills, or centered bottom mono hint lines into the component; put demo controls and presets in `meta.json` `knobs`.
   - **Zero brand bleed & zero legacy shell:** do not default to `#7c3aed` without `design.brandAccentReason`, and never copy `rounded-[22px]` + `bg-[#111218]`/`#121319` + `shadow-[0_20px_48px]` from neighbor components. Prefer a companion `<slug>.css` for real material lighting, layered shadows, grain/texture, and typography voice.
   - **Chromeless `bare?: boolean` prop (required for backgrounds, shaders, 3D visuals, media frames, and standalone sheets):** when `bare={true}` (used automatically by the `In page` / `/showcase/[slug]` tab and optionally by `design.previewBare`), render **only** the pure component surface with **zero** outer demo framing so it blends seamlessly into a real website.
   - **Real photography over placeholder shapes:** photo/editorial/manga/book components must use real visual assets (and mirror any files under `apps/web/public/demo/` into `apps/admin/public/demo/`, enforced by `scripts/demo-pictures.test.ts`), accepting an optional `imageUrl` prop for consumers.
   - Do **not** import from `apps/web/**` (no `useMessages()`, no app-internal hooks).
   - Shared helpers (`createFrameLoop`, `prefersReducedMotion`, `playTactileClick`) come from `../_shared/<helper>` and are declared in `registryDependencies` (`@luva/frame-loop`, `@luva/tactile-click`).
   - Never use `<form>` or `type="submit"` inside runtime components (production DemoBench iframes run with `sandbox="allow-scripts"`).
2. **`meta.json`** (validated by `packages/registry/src/web-meta.ts`):
   - **Required `design` block for all new components:** `archetype` (one of the 12 canonical values in `DESIGN_ARCHETYPES`), `anchor` (concrete real-world object/print/device reference), `previewTheme` (`'light' | 'dark'`), optional `previewBg` (`#rrggbb`), optional `previewBare`, optional `previewFullBleed`, `palette` (2–6 hex colors), `surface`, `typography`, `signatureDetail`, and optional `brandAccentReason` (required if using `#7c3aed`).
   - Bilingual `summary` (`vi` and `en`), `knobs`, optional `autoplay`, `frame.maxWidth`, and bilingual `labels` (`vi` / `en`).
   - **`showcase` block (optional, auto-wired by `registry:codegen`):** declare `layout` (`full-bleed-hero`, `editorial-magazine`, `fintech-app`, `trading-terminal`, `auth-checkout-split`, `dev-docs-landing`, `audio-room`, `reader-transit`), `brand` (an authentic independent product brand — never `"Luva *"`), `mockDomain`, `accent`, optional `companionSlug`/`hasAudio`, and bilingual `copy.vi` / `copy.en`. `ComponentSceneRenderer` picks this up automatically for both the `DemoBench` `In page` tab and `/showcase/<slug>`.

## Step 2 — Register in `packages/registry/registry.json`

Append one entry to `packages/registry/registry.json` with `slug`, `name`, `description`, `category`, `tags` (matching at least one UI pattern group in `apps/web/features/catalog/catalog-collections.ts`), `accessTier` (`free` or `pro`), `latestVersion` (`1.0.0`), `entry`, `exportName`, `dependencies`, and `registryDependencies`.

## Step 3 — Generate web wiring, capture real preview, & package the API release

Run:

```sh
bun run registry:codegen
bun run previews:capture -- http://localhost:3000 --only=<slug>
bun scripts/registry-release.ts <slug> 1.0.0
```

What these commands automate:

- `bun run registry:codegen` regenerates `apps/web/features/craft/generated/registry-index.ts` and `apps/web/i18n/messages/craft/generated-labels.ts`. Dynamic routes `apps/web/app/[lang]/runtime/[slug]/page.tsx`, `apps/web/app/[lang]/runtime/showcase/[slug]/page.tsx`, `apps/web/app/[lang]/(site)/showcase/[slug]/page.tsx`, and `apps/web/i18n/line-parity.ts` pick up the new slug automatically.
- `bun run previews:capture -- http://localhost:3000 --only=<slug>` captures a real 2x WebP card thumbnail directly from `/en/runtime/<slug>` using that component's `design.previewTheme`, `design.previewBg`, `design.previewBare`, and `design.previewFullBleed` into `apps/web/public/previews/<slug>.webp` so the outer gallery card matches the live component inside 1:1 (enforced by `apps/web/features/showcase/component-scenes.test.ts`). Open the captured `.webp` alongside 3 recent previews for the mandatory visual self-critique before reporting done.
- `bun scripts/registry-release.ts <slug> 1.0.0` rewrites `../_shared/*` imports to `@/lib/luva/*`, checks declared dependencies, verifies the bundle with `Bun.build`, and emits the immutable snapshot + SHA-256 `release.json` under `apps/api/registry/<slug>/1.0.0/`.
- No SQL is needed. The production release runs `bun run registry:sync`, which adds the components and releases the database does not have yet. It never edits an existing component row, changes a published release or lowers `latestVersion`. For a new version, raise `latestVersion` and package it again. Run the same command with a local `DATABASE_URL` to try a component locally.

## Security & verification

- Pro component source stays gated by `apps/api` (`GET /registry/:slug` and `GET /r/:slug.json` require an active Pro subscription or admin role); public web bundles never expose Pro raw `.tsx` source code.
- Before opening a PR, run `bun run verify` (`lint`, `boundary`, `verify:rules`, `typecheck`, `test`, `build`). `bun run verify:rules` executes `scripts/verify-registry-diversity.ts` to block missing `design` metadata, legacy shell clones, unjustified `#7c3aed` bleed, chrome sandwiches, AI-cliche copy, and consecutive archetype/dark-theme repetition. `scripts/registry-codegen.test.ts`, `scripts/demo-pictures.test.ts`, and `apps/web/features/showcase/component-scenes.test.ts` fail automatically if generated wiring, preview captures, or showcase scenes drift.
