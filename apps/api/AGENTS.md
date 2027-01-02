# apps/api — Backend agent rules

You are working in the Backend domain of component-marketplace. Repo-wide rules
live in the root `AGENTS.md` (+ `docs/ENGINEERING.md`, `CONTRIBUTING.md`); this
file adds Backend-specific scope only. Backend owner: @NguyenTuMinhLong.

## Scope

- READ anything in the repo. EDIT `apps/api/**` (+ `packages/db/**` after the
  Database PR is merged onto main).
- Do NOT edit `apps/web/**` or `packages/shared/**` to make your feature pass.
  Found a bug outside this domain? Report it in the task/PR — the code owner
  fixes it.
- Root configs (`package.json`, `bun.lock`, CI, compose): coordinate in the task
  before touching them; never edit silently.

## Boundaries (CI-enforced: `bun run boundary`)

- Never import from `apps/web` — direct or relative.
- Allowed internal dependencies: `@marketplace/shared`, `@marketplace/db`.
- Do not leak internal DB models as public API responses. Public DTOs and
  validation schemas belong in `@marketplace/shared`.

## API contracts

- `createServer()` and the existing `/health` contract must not break.
- Breaking contract changes: make them additive first, notify the frontend
  owner in the PR, and add compatibility tests.

## Env variables (validated at boot — issue #29)

Validated with zod at startup (`src/env.ts`, `parseApiEnv`). Unknown variables
are ignored (Vercel/compose inject plenty). Invalid values ⇒ `ApiConfigError`

- exit 1 — message names the variable, NEVER its value.

| Var                               | Meaning                                             | Invalid/missing behavior                                                                                                                      |
| --------------------------------- | --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `PORT`                            | listen port                                         | default `4000`; non-numeric/out-of-range ⇒ boot fails                                                                                         |
| `NODE_ENV`                        | `development` / `test` / `production`               | default `development`; other values ⇒ boot fails                                                                                              |
| `DATABASE_URL`                    | postgres connection (postgres.js)                   | optional; empty/missing ⇒ degraded (`/health` OK, `/health/db` 503); non-postgres scheme ⇒ boot fails                                         |
| `CORS_ORIGINS`                    | CSV exact-match origin allowlist (dev cross-origin) | optional; prod same-origin `/api/*` (Vercel Services) needs none                                                                              |
| `AUTH_TRUSTED_ORIGINS`            | CSV origins that sign in through their own proxy    | optional; exact http(s) origins only; wildcard or path ⇒ boot fails                                                                           |
| `BETTER_AUTH_SECRET`              | Better Auth signing/encryption secret               | required with `DATABASE_URL` in production; at least 32 characters; never log                                                                 |
| `BETTER_AUTH_URL`                 | Better Auth public API base URL                     | required with `DATABASE_URL` in production; absolute `http(s)` URL                                                                            |
| `RESEND_API_KEY`                  | Resend API credential for verification/reset email  | optional; set or omit together with `AUTH_EMAIL_FROM`; never log                                                                              |
| `AUTH_EMAIL_FROM`                 | Verified sender email address used by Resend        | optional; set or omit together with `RESEND_API_KEY`                                                                                          |
| `GOOGLE_CLIENT_ID`                | Google OAuth client id                              | optional; set or omit together with `GOOGLE_CLIENT_SECRET`; never log the secret                                                              |
| `GOOGLE_CLIENT_SECRET`            | Google OAuth client secret                          | optional; pair with `GOOGLE_CLIENT_ID`                                                                                                        |
| `GITHUB_CLIENT_ID`                | GitHub OAuth client id                              | optional; set or omit together with `GITHUB_CLIENT_SECRET`; never log the secret                                                              |
| `GITHUB_CLIENT_SECRET`            | GitHub OAuth client secret                          | optional; pair with `GITHUB_CLIENT_ID`                                                                                                        |
| `GITHUB_APP_CLIENT_ID`            | GitHub App of the admin Control Room                | optional; pair with `GITHUB_APP_CLIENT_SECRET`; missing, or no `ADMIN_URL` ⇒ `/admin/control-room*` answers 503 `CONTROL_ROOM_NOT_CONFIGURED` |
| `GITHUB_APP_CLIENT_SECRET`        | Secret of that app                                  | optional; pair with `GITHUB_APP_CLIENT_ID`; never log                                                                                         |
| `ADMIN_URL`                       | Address of the admin site                           | optional; GitHub sends an admin back to it                                                                                                    |
| `GITHUB_RELEASE_REPOSITORY`       | `owner/name` whose `release.yml` is dispatched      | default `longvan-startup/component-marketplace`; not `owner/name` ⇒ boot fails                                                                |
| `VERCEL_AUTOMATION_BYPASS_SECRET` | Opens staged web + API builds for preview           | optional; set by Vercel once enabled; missing ⇒ no preview; never log                                                                         |
| `VERCEL_ADMIN_BYPASS_SECRET`      | Same secret of the admin project                    | optional; missing ⇒ no admin preview; never log                                                                                               |
| `DB_POOL_MAX`                     | postgres.js pool size for a long-running host       | optional integer 1–20; empty/missing keeps the driver default; invalid ⇒ boot fails; Vercel still forces 1                                    |
| `DB_POOL_IDLE_TIMEOUT`            | seconds before an idle pool connection closes       | optional integer 1–600; empty/missing keeps the driver default; invalid ⇒ boot fails; ignored on Vercel                                       |
| `TRUST_PROXY_HOPS`                | reverse-proxy hop count for Express `trust proxy`   | optional integer 0–5; unset/0 disables `trust proxy` so `X-Forwarded-For` is ignored; set to `1` behind nginx/Caddy on VM                     |

To set up the Control Room variables, guide the owner with `docs/CONTROL_ROOM_SETUP.md`.

Never log the values of these variables (secrets live inside `DATABASE_URL`).

## Error envelope (issue #29 §B)

Every non-auth error response — 404 fallback, thrown `ApiHttpError`, express
JSON parse failure, unexpected 500 — goes through `sendError()`
(`src/errors.ts`) and is validated against `apiErrorSchema` from `@marketplace/shared`:
`{ code: UPPER_SNAKE, message, status 400–599, details? }`. Stack traces and
db/host details never leave the server.

`/api/auth/*` is owned by Better Auth and keeps its response shape, including
auth errors. Do not wrap or translate those responses in the API; frontend code
maps Better Auth error codes/messages to UI states.

## Email layout

Every email uses the same layout as the auth emails. A new email reuses it
(`src/auth/email-template.ts` for layout, `email-copy.ts` for wording,
`email-images.ts` for artwork); do not design a second one.
The Pro plan emails (`src/membership/email.ts`) are an example: `renderEmail`
plus their own copy. They never show an amount while checkout is a mock.

It looks like the web app: the same tokens (as hex values), Inter, cards with a
thin border, and the web's own artwork and wording. Blocks, in order:

1. Logo: the three blocks as a picture, the name as live text.
2. Card, at most 560px: 44px two-line heading with the second line violet, 16px
   paragraph, violet pill button, a small note, 466px hero picture.
3. 20px section title and a two-column list with thin top rules (one column on
   phones).
4. Card with the two round team photos, a thank-you line and the web tagline.
5. Footer: note, blurb, links to `/legal`, and the web's dot mountain.

Rules: tables with inline styles in the light theme; the dark theme comes from
the classes in `DARK`, which only mail apps that support `prefers-color-scheme`
apply, so text stays live text and pictures work on both backgrounds; wording in
Vietnamese and English, picked from the `luva-locale` cookie of the request;
pictures are inline attachments referenced by `cid:`; escape every user value; no
links to pages that do not exist, no invented postal address, no photos or marks
that are not ours.

## Device flow hardening (issue #358)

| Layer                                                   | Scope              | Limit                                   | Window / Lockout               | Response                                                                        |
| ------------------------------------------------------- | ------------------ | --------------------------------------- | ------------------------------ | ------------------------------------------------------------------------------- |
| Code creation (`POST /device/code`)                     | IP                 | 5 req                                   | 60s                            | `429 RATE_LIMITED` + `Retry-After`                                              |
| Verify endpoints (`GET/POST /device/verify`)            | IP / Account       | 15 req (IP) · 10 req (Account)          | 60s                            | `429 RATE_LIMITED` + `Retry-After`                                              |
| Failed `user_code` attempts (`GET/POST /device/verify`) | Account / IP       | 5 failures (Account) · 15 failures (IP) | 15 min window · 15 min lockout | `429 RATE_LIMITED` + `Retry-After` (blocks even valid `user_code` while locked) |
| Token polling (`POST /device/token`)                    | IP                 | 90 req                                  | 60s                            | `429 RATE_LIMITED` + `Retry-After`                                              |
| Per-device poll cadence (`POST /device/token`)          | `device_code` (DB) | `>= interval` (default 5s)              | `+5s` per violation (max 60s)  | `400 slow_down` + `interval`                                                    |

Operational tradeoffs:

- **Shared NAT**: IP-based lockout (15 failures / 15 min) can lock out legitimate users behind the same office/mobile NAT IP if enough failed guesses originate from that IP. On a VM behind nginx/Caddy, configure `TRUST_PROXY_HOPS=1` so all users are not collapsed into the proxy loopback IP.
- **In-memory state**: Rate-limit and failed-attempt lockout counters live in process RAM (reset on restart, not shared across replicas). Acceptable for the current single-VM deployment (#308); move to PostgreSQL or Redis before horizontal multi-instance scaling.
- All `/device/*` responses include `Cache-Control: no-store` and `Pragma: no-cache`, and `GET`/`POST /device/verify` return a uniform `404 NOT_FOUND` for invalid-format, unknown, or expired `user_code` values.

## Profile photos (issue #378)

- `POST /me/avatar` takes the image bytes (WebP, JPEG or PNG, checked by
  content, at most 1.5 MB, 10 uploads per minute per user);
  `DELETE /me/avatar` removes the photo. Both need a session.
- Photos live in `S3_BUCKET_MEDIA` and are read through `GET /media/avatars/*`, so
  the bucket stays private. `MEDIA_PUBLIC_BASE_URL` replaces that route when the
  bucket has a public address.
- Without `STORAGE_MODE=s3` a production API answers
  `503 AVATAR_UPLOAD_UNAVAILABLE`; local runs keep the files in a temp folder.

## Community pictures and reactions (issue #439)

- `POST /community/media` takes the bytes of one WebP, JPEG or PNG (checked by
  content, at most 4 MB and 10 000 px a side, 40 uploads per 10 minutes per
  user) and answers with an attachment. The host refuses requests over 4.5 MB,
  so a video needs an upload straight to the bucket; that is not built.
- `attachmentIds` (at most 4) on a new thread, reply or chat message ties the
  uploads to it in the same transaction. Only the uploader can, and only once;
  anything else answers `422 ATTACHMENT_NOT_FOUND` and nothing is written.
- Files share the avatar bucket under `community/` and are read through
  `GET /media/community/*`. They are deleted with their thread, reply or
  message. An upload that is never posted goes away with the next upload of the
  same user after one day.
- Without storage a production API answers `503 MEDIA_UPLOAD_UNAVAILABLE`.
- `POST /community/threads/:id/reactions` takes `{ kind }`; an empty body is a
  `like`. Everyone has one reaction per thread. `upvoteCount` is the total of
  all kinds.

## Quality gates (all required before declaring "done")

- `bun run --cwd apps/api typecheck`
- `bun run lint` (repo-wide Biome)
- `bun test` and `bun run build:api`
- Preserve the `createServer()` test contract; Docker runtime smoke when the
  server behavior changed.

## Super admin (issue #559)

- What a role may do is `can(role, permission)` from `@marketplace/shared`; never
  compare role names. Routes: `PATCH /admin/users/:id/role`,
  `POST /admin/users/:id/pro`, `POST /admin/users/:id/pro/revoke`,
  `GET /admin/audit-log`.
- They read the cookie session only. Nobody changes their own role. Only a plan
  with `provider = 'manual'` can be revoked. Every change writes an
  `admin_audit_log` row in the same transaction.
- The first super admin comes from the `Grant first super admin` workflow. Do not
  run it before admin, web and mobile releases understand the role.
