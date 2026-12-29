# Component registry source

Published component source is versioned in this Git tree, outside PostgreSQL:

```text
registry/<component-slug>/<latest-version>/
```

The database keeps three normalized records for the installable catalog: `components` stores catalog metadata and the current release pointer; `component_releases` stores one row for each component version; and `component_release_files` stores each relative source path with its SHA-256 digest. Source text stays in this repository. The API serves only ledger paths for the release matching a published Free component's `latest_version`; it does not discover files by scanning the directory. Missing matching release returns 404. Missing files or invalid checksums return 500 without source content.

The API validates slugs, versions, and paths before reading files. Symlinks, hidden files, unsupported file types, invalid UTF-8, and oversized releases are rejected. The release directory and ledger entries must be prepared before updating a component's `latest_version`; this read endpoint does not create or update release records.

## Image Accordion 1.0.0 development registration

The checked-in release is installed into a local PostgreSQL database only by an explicit development command. It is not a production seed or migration. Start a disposable local database, apply the workspace migrations, then register the release:

```sh
bun run db:migrate
IMAGE_ACCORDION_DEV_DATABASE_URL=postgres://user:password@127.0.0.1:5432/component_marketplace bun apps/api/scripts/register-image-accordion.ts
```

The command rejects production mode and non-local database hosts. It verifies every source file before writing, records the metadata, version, paths and checksums in the existing tables, and is safe to run again when the existing release matches the checked-in bytes. To make the source available through the API, use a live API with that development database and open `/components/image-accordion` with `API_MODE=live`. Production catalog data must be managed through the owner-approved release workflow.

## Stone Skip 1.0.0 development registration

Register its checked-in source release and catalog row in a local PostgreSQL database:

```sh
STONE_SKIP_DEV_DATABASE_URL=postgres://user:password@127.0.0.1:5432/component_marketplace bun apps/api/scripts/register-stone-skip.ts
```

This command is local-development-only and rejects production mode or non-loopback hosts. It inserts the component metadata and the release file/checksum ledger in one transaction. The source bytes remain in Git. With `API_MODE=live`, the web app requests `/registry/stone-skip` through the existing public API; production data still requires the owner-approved release process.

## Stacked Bars 1.0.0 development registration

Register the checked-in React component, sample data, and catalog metadata in a local PostgreSQL database:

```sh
STACKED_BARS_DEV_DATABASE_URL=postgres://user:password@127.0.0.1:5432/component_marketplace bun apps/api/scripts/register-stacked-bars.ts
```

The command accepts only a local PostgreSQL URL and refuses production mode. It writes the published Free catalog row and source checksum ledger in one transaction. The release uses React 19 as its only runtime peer dependency; its sample values are explicitly labeled and consumers should pass their own data. With `API_MODE=live`, the Bench source panel reads `/registry/stacked-bars`. No payment, membership, or production seeding is part of this release.

## Glass Bubble 1.0.0 development registration

Register the Pro catalog row and its checked-in source ledger in a local
PostgreSQL database:

```sh
GLASS_BUBBLE_DEV_DATABASE_URL=postgres://user:password@127.0.0.1:5432/component_marketplace bun apps/api/scripts/register-glass-bubble.ts
```

The command only accepts a local PostgreSQL URL. Glass Bubble is Pro with a
zero-valued VND amount; the amount does not create a purchase or grant install
access. The public Free registry therefore does not serve this source.

## Production catalog preparation

The forward catalog migration `0009_production_catalog_seed.sql` seeds the three Free demos and Glass Bubble `1.0.0` with their release rows and file checksums. Forward migration `0012_craft_catalog_seed.sql` adds the seven tactile craft releases (`command-vault` Free plus `vernier-ruler`, `vinyl-sleeve`, `paper-fold`, `split-flap`, `market-candle-chart`, and `metallic-card` Pro at `1.0.0`) and registers the spherical-lens `glass-bubble` `1.1.0` release (bumping `latest_version` from `1.0.0` to `1.1.0` only after ledger rows are present). Both migrations run count-only preflights and never overwrite manual catalog edits. Production applies migrations only through the protected, owner-approved release workflow.

Later components need no seed migration: `Production release` runs `bun run registry:sync`, which adds the missing components and releases from `packages/registry/registry.json` after promotion.

Do not store component source in the `components` table. This directory is copied into the API build output for Docker; the API Vercel service explicitly includes it in the function bundle.

## Package dependencies in `release.json`

Releases may include a `release.json` manifest in `registry/<slug>/<version>/release.json` with optional `dependencies` (valid npm package specifiers) and `registryDependencies` (shadcn item names or `https://` item URLs). `GET /r/:slug.json` reads and validates these fields into the shadcn `registry-item.json` payload while excluding `release.json` from `files[]`. The shared helpers `@luva/frame-loop` and `@luva/tactile-click` are not catalog items: their source lives in `registry/_shared/`, and the API ships it inside the item as `lib/luva/<helper>.ts` instead of listing it in `registryDependencies`. A new helper also needs an entry in `src/catalog/registry-releases/install-dependencies.ts`. Component files install to `components/luva/<slug>/`, so their relative imports keep working. Legacy `1.0.0` releases without `release.json` omit those fields for backward compatibility.
