# packages/db — Database layer rules

You are working in the Database domain of component-marketplace. Repo-wide
rules live in the root `AGENTS.md` (+ scoped `apps/api/AGENTS.md` for the
API/domain contract). Backend owner: @NguyenTuMinhLong.

## Scope

- READ anything. EDIT only `packages/db/**` — schema, migrations, config, and
  this package's tests. CI/GitHub Actions edits that touch migrations need the
  other owner's review (infra = both).
- Migrations are append-only once shipped: never edit or delete an existing
  migration file. Fix forward with a new migration.

## Boundaries (CI-enforced: `bun run boundary`)

- Only this package may own drizzle: `apps/web` must never import it
  (frontend talks to the backend via its public HTTP API).
- Consumers import through the package specifier `@marketplace/db` only —
  never relative paths into `packages/db/src`.
- Do not leak DB models into public API responses directly (DTOs live in
  `@marketplace/shared`).

## Conventions

- `packages/db/drizzle/meta/*` is generated output — regenerate, never
  hand-edit.
- Schema changes: update `src/schema.ts` → `bun run db:generate` → review the
  generated SQL before committing → `bun run db:migrate` locally against the
  compose Postgres (host port 5433, password in `.env`).
- Better Auth account identities are unique by `(provider_id, account_id)`;
  keep the `accounts_provider_account_unique` index. Before applying it to a
  database with existing data, run the count-only preflight query recorded in
  issue #97. Stop if collisions exist; do not clean credentials automatically.
- User emails are stored lowercase and unique under `lower(email)`. Migration
  `0004` checks for case-insensitive collisions before normalizing existing
  values; resolve any collision manually before retrying it.
- The `users_integrity_before_write` trigger normalizes email on insert/update
  and refreshes `updated_at` on every update. Keep this database-enforced rule
  in a forward migration; Drizzle schema snapshots do not represent triggers.
- Catalog components use the shared category set `animation`,
  `react-component`, and `tool`; never restore a `general` default. The
  category conversion migration must stop with a count-only error if legacy
  rows contain unsupported values. Do not guess a replacement category.
- Component tags are a bounded `varchar(40)[]` (maximum 12 values), with a GIN
  index for exact tag filtering. Keep tag validation at the request boundary
  and the count/empty-value checks in PostgreSQL. A normalized tag table needs
  a separate product use case such as curated tag metadata or aliases.
- Component update price is stored in minor currency units with its 3-letter
  currency code. `NULL` means no configured amount; zero is allowed as an
  explicit zero-valued catalog amount. Only a positive amount may be paired
  with `requires_payment_for_update = true`. These fields do not represent a
  purchase, payment, or entitlement, and do not determine `access_tier`.
- `components.access_tier` is `free` or `pro`, `NOT NULL`, default `free`.
  Migration `0006` counts rows that have `price_amount_minor` set
  while `requires_payment_for_update` is false, and it does that before any
  DDL. A non-zero count stops the migration and assigns no tier. Rows with
  `requires_payment_for_update = true` become `pro`. Every other row stays
  `free` via the column default. Later writes may set `pro` while the legacy
  price columns stay null.
- `components.latest_version` is the current catalog value, not release
  history. A component row is catalog metadata only: do not add source text,
  a registry JSON blob, playground state, a per-row license, or install
  entitlement. The license ships with each release as a file, not as a column. Add
  `component_releases` and release-file path/checksum tables only with an
  approved version-delivery task; the file bytes stay in git or a build
  artifact. Release versions use the same `x.y.z` syntax as the catalog,
  unique per component. Release-file paths are safe, non-empty paths relative
  to the versioned release directory; SHA-256 checksums are lowercase hex.
  Payment gating must not be inferred from `latest_version` or the legacy
  price columns.
- `component_releases.changelog` (nullable, at most 5000 characters) and
  `is_breaking` are the only mutable release data; files and checksums of a
  published release never change (#503).
- `device_authorization_codes` tracks OAuth 2.0 Device Authorization Flow
  (#319): `device_code_hash` stores only the lowercase 64-hex SHA-256 digest of
  `device_code` (never plaintext), `user_code` stores the normalized 8-char
  unambiguous uppercase code without hyphens
  (`^[BCDFGHJKLMNPQRSTVWXYZ23456789]{8}$`), `status` uses the
  `device_authorization_status` `pgEnum` (`pending`, `approved`, `denied`,
  `consumed`), and `interval_seconds` is bounded to `1..60`.
- Community Forum & Live Chat tables (`#430`, RFC-01):
  - `forum_categories` (5 seeded slugs) & `chat_channels` (4 seeded slugs) are
    seeded idempotently in migration `0017_community_chat_seed.sql`.
  - `forum_threads` enforces `idea_status IS NULL OR thread_type = 'idea'` and
    `accepted_reply_id IS NULL OR thread_type = 'question'`. Pagination indexes
    include `id` as the final tie-breaker.
  - `forum_replies` uses a `UNIQUE (thread_id, id)` constraint plus composite
    foreign key `(thread_id, parent_reply_id) -> (thread_id, id)`
    (`ON DELETE RESTRICT`) so replies can never reference a parent from another
    thread, plus `depth` `0..4` and tombstone check (`NOT is_deleted OR body = ''`).
  - `chat_channels.last_seq` (`BIGINT >= 0`) drives atomic per-channel sequence
    allocation (`UPDATE ... SET last_seq = last_seq + 1 RETURNING` in the same
    transaction as message insert); `chat_messages.seq` and
    `chat_read_states.last_read_seq` use `bigint({ mode: 'bigint' })` and
    serialize as decimal strings in JSON DTOs.
  - Deleting a user sets `author_id` to `NULL` on threads/replies/messages
    (preserving discussion history) and cascades `forum_reactions` and
    `chat_read_states`.
- `community_attachments` (#439) holds one row per uploaded picture. At most one
  of `thread_id`, `reply_id`, `message_id` is set; none means not posted yet.
  The bytes live in the media bucket under `storage_key`, so delete rows through
  `apps/api/src/community/attachments.ts`, which also deletes the file.
- `forum_reactions.kind` defaults to `like`; `forum_threads.upvote_count` is the
  total of all kinds.
- `user_notifications` (#504) holds in-app community notifications. The composite
  foreign key `(thread_id, reply_id)` keeps the reply inside its thread, and
  `UNIQUE (reply_id, type, user_id)` makes each event notify once, even when an
  accepted answer is toggled. Threads and replies are soft-deleted, so the
  cascade does not run for them: readers must filter `is_deleted` themselves.
- `users.role` includes `super_admin` (#559). What a role may do lives in
  `@marketplace/shared` (`can`), not in queries. `admin_audit_log`
  (`src/schema-audit.ts`) is append-only; deleting a user sets its ids to `NULL`.
- `component_installers` holds one row per UTC day, component and installer, only
  for the running month. `installer_key` is an HMAC that changes every month;
  never store an IP address or account id there. The first install or stats read
  of a new month writes the count to `installer_monthly_totals` and deletes the
  old rows.
- CI runs on a blank volume and does not apply migrations automatically; the
  `/health/db` check only pings `select 1` (see issue #15).

## Quality gates

- `bun run --cwd packages/db typecheck` and `bun run --cwd packages/db build`
- `bun run lint` (repo-wide Biome)
- `bun test` (including the `/health/db` endpoint tests)
- For migration changes: verify a fresh `docker compose up -d` + manual
  `db:migrate` applies cleanly from a blank volume.
