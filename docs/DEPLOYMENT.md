# Deployment and release runbook

## Release policy

The production path is:

```text
Merge to main → required CI passes → prepare immutable artifacts → Ready to Release
                                                        ↓ owner confirms
                                      protected GitHub release workflow → Production

Merge touching packages/db/drizzle/** → DB Migrate waits for `production` approval → Neon production
```

`CI` still owns lint, typecheck, tests, build and Docker runtime/migration smoke checks. `CD preparation` runs only after a successful `CI` push to `main`. It may publish the API image under its full commit SHA and create a Vercel production-target deployment with domains skipped. It never runs production migrations, assigns production domains, or deploys to a VPS.

Production migrations have two entry points, and both use the `production` environment:

- **`DB Migrate`** (`.github/workflows/db-migrate.yml`) starts when a push to `main` changes `packages/db/drizzle/**`, or by manual `workflow_dispatch`. It uses the secret `DATABASE_URL_DIRECT`. It skips with a notice when the secret is missing and fails when the URL is a pooled (`-pooler`) one or does not start with `postgres://` or `postgresql://`. After migrating it checks that every migration in the repository is recorded in the database, then probes the live API. It does not wait for `CI` on `main`, so check that `CI` is green for the commit before approving it.
- **`Production release`** runs `db:migrate` with `PROD_DATABASE_URL` before it promotes. When `DB Migrate` has already applied the migrations, this step has nothing left to apply.

Both workflows call `/health/db` through the optional variable `API_HEALTH_DB_URL`, and skip the call when it is unset. In `DB Migrate` the live API is still the previous release, so the probe only shows that the new schema did not break it. In `Production release` it runs after promotion, so it also finds a live API whose database lacks the new migrations, for example when `DATABASE_URL` on Vercel and `PROD_DATABASE_URL` name different databases.

`DB Migrate` can therefore change the production schema while the previously released code is still live. Every migration must stay compatible with that code: add first, and remove or rename only in a later release. The two workflows are in separate concurrency groups, so do not approve both at the same time.

The component registry source of truth is `apps/api/registry/<slug>/<version>/` in Git. The API build copies that tree beside the Docker bundle at `apps/api/dist/registry`; the Vercel API service includes `registry/**/*` in the `dist/index.js` function bundle and resolves it beside the function entrypoint. Test fixtures live under `apps/api/test/fixtures/registry` and are not part of the deployment bundle.

New Pro components are the exception: their source and releases live in a private repository and are merged during the build, see [PRO_SOURCE.md](PRO_SOURCE.md).

The normalized release ledger and local development registration command are documented in [the registry README](../apps/api/registry/README.md). A registration command never seeds production data. Releases that have no seed migration reach production through `bun run registry:sync`, which `Production release` runs after promotion. It only adds missing components and releases.

The root [`vercel.json`](../vercel.json) disables automatic Vercel Git deployments for every branch; a CLI-created staged deployment is the only Vercel candidate used for release. The API service is built by `@vercel/backends`. Older Vercel CLI releases (`vercel@65.12.1` / `@vercel/backends@25.0.0`) called `ts.sys.readFile` unconditionally and crashed under TypeScript 7 (`Cannot read properties of undefined (reading 'readFile')`). `CD preparation` pins `vercel@69.7.0` (whose `@vercel/backends` checks `hasLegacyCompilerApi` and skips its legacy compiler check when TypeScript 7 is installed), while `CI` (`bun run typecheck`) and `apps/api`'s build (`tsc --noEmit`) continue to enforce full TypeScript 7 typechecking. The same builder then loads `dist/index.js` as CommonJS at `/var/task/index.js`. The API build emits a CommonJS bundle for that file; an ESM `index.js` crashes at runtime with `Cannot use import statement outside a module`. Web and API share this one Vercel project and one release target (`vercel-services`). They must not be deployed as two separate Vercel projects. The admin app is a separate project and a separate target (`vercel-admin`).

The web Next.js build uses its default output on Vercel so the Vercel Next adapter can produce the image optimization route. The Docker builder opts into standalone output with `NEXT_OUTPUT_STANDALONE=1`; keep that setting scoped to `docker/web.Dockerfile`. Production verification is still required before removing `unoptimized` from the auth showcase: request `/_next/image` for a showcase image at widths 384 and 640, plus a second public raster image, and confirm successful optimized image responses.

The `Production release` workflow can be started only with GitHub `workflow_dispatch`. The dispatch binds a full SHA and staged Vercel deployment ID; before the job promotes, it rechecks CI readiness and fetches that exact deployment ID. It returns `409` if the SHA changed or the pinned deployment no longer belongs to the configured project, is `READY`, and contains the exact same SHA. It does not substitute another deployment merely because the candidate list changed. The workflow independently checks that the full SHA is still on `main`, that required CI passed for that SHA, and that the staged deployment belongs to the configured project, is `READY`, and contains the exact same SHA. It uses `GET /v2/deployments/{id}/aliases` to distinguish an already-promoted deployment from a staged deployment and, after promotion, waits until that exact deployment has aliases. It applies database migrations only after the protected `production` environment allows the job and only for a deployment that is not already live, then promotes the immutable deployment without rebuilding. A successful release for the same SHA is a no-op on re-dispatch; a shared concurrency group serializes production releases. A failed release can be retried only when the new dispatch is bound to the latest failed run ID; an older queued dispatch cannot turn a failed attempt into an automatic retry.

The release input is the oldest `READY` deployment for the latest CI-verified SHA from the deployments that Vercel returns; ties are broken by deployment ID. Alias assignment does not affect candidate ranking, so a Vercel alias-state update cannot switch the selected ID. The `CD preparation` staging job is serialized per commit SHA and reuses an existing ready staged deployment only when `GET /v2/deployments/{id}/aliases` confirms it has no assigned aliases. The deployment details `alias` field alone is not authoritative: it can be empty while a custom alias points at the deployment. Checking the alias endpoint prevents a promoted deployment from being mistaken for a fresh staging candidate.

## Control Room

`/control-room` in the admin app shows what is live, what waits, and starts `Production release` for you. It replaces copying the SHA and the deployment ID by hand; the workflow and its approval stay the same.

- `CD preparation` records each staged build as an artifact named `staged.<target>.<sha>.<deployment id>.<host>`, kept for 30 days. The API reads the ID from that name and never accepts one from the browser. The page shows the four values of the release form, ready to copy, for a release by hand.
- Before it dispatches, the API reads GitHub again and answers `409` when a newer build exists, a release of that target is running, the version is live, or the last release of that build failed and the request does not name the failed run.
- Only admins with write access to this repository get in. Each of them connects their own GitHub account with the button on the page, through the GitHub App of the Control Room. The API asks GitHub for the permission of that account; `read` does not count, because the repository is public. A read keeps the answer for 60 seconds, a release always asks again.
- The token of a connection can do only what both the app and that person may do, on the repositories the app is installed on. The API seals it in an `HttpOnly` cookie of that browser, tied to the admin who connected, and stores it nowhere else. The connection ends after 8 hours; then the admin connects again. `Disconnect` removes the cookie and ends the token on GitHub.
- A release, an approval and a rerun carry the name of the person on GitHub. The API also logs the ID of the admin who asked.
- The `production` environment still waits for a required reviewer. That person can approve in the Control Room: the API reads the reviewers from GitHub and refuses everybody else, also other admins with write access. Approving is always a click of its own, never part of a release. When the app has no `Deployments: Read and write`, the page links to GitHub instead.
- The GitHub Actions block lists the recent runs of `ci.yml`, `cd.yml`, `db-migrate.yml` and `release.yml`, with their steps. Runs that wait for approval come first. A failed check or build can be run again from there; a failed migration or release cannot, because someone must read its log first.
- Preview opens the staged build through Vercel's Protection Bypass for Automation. That build uses production data. The bypass key becomes part of the address the admin's browser opens, so rotate it if an admin leaves.

Setup, once:

1. An owner of the GitHub organization opens the GitHub App `marketplace-control-room` (Organization settings, Developer settings, GitHub Apps). Its settings:
   - Callback URL: `https://<admin domain>/api/admin/control-room/github/callback`, and no other address.
   - Expiring user access tokens stay on. The webhook stays off.
   - Repository permissions: `Actions` and `Deployments: Read and write`. Nothing else has to be writable.
   - Installed on this repository only. A changed permission has to be accepted on the installation.
2. In the same place, generate a client secret and remove the old ones. Whoever has it cannot release by it alone, but keep it only in Vercel.
3. The Vercel owner sets `GITHUB_APP_CLIENT_ID` and `GITHUB_APP_CLIENT_SECRET` in the production environment of the Marketplace project. `ADMIN_URL` has to be the address of the admin site; the web app already uses it.
4. For previews, turn on Protection Bypass for Automation in both Vercel projects. Vercel gives the Marketplace project its own key as `VERCEL_AUTOMATION_BYPASS_SECRET`. Copy the key of the admin project into the Marketplace project as `VERCEL_ADMIN_BYPASS_SECRET`.
5. Release the Marketplace project so the API reads the new values.

For a local API, add `http://localhost:4000/admin/control-room/github/callback` as a second callback URL while you test, and remove it afterwards.

## Release targets

| Target              | Release boundary                                                | Current behavior                                                                                                    |
| ------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Web + Backend / API | One Vercel project and one staged deployment                    | Prepared after CI if Vercel Actions configuration exists; explicit promotion only.                                  |
| Admin               | Its own Vercel project, root directory `apps/admin`             | Release target `vercel-admin`. Staged after CI once `VERCEL_ADMIN_PROJECT_ID` is set; promotion never migrates.     |
| VPS API             | Manual pull of the GHCR SHA image via `deploy/vps/compose.yaml` | No automatic SSH promotion. The release workflow still promotes Vercel. Database stays Neon.                        |
| Neon database       | `DB Migrate` after merge, or the production release             | `drizzle-kit migrate` runs in either workflow, behind the `production` environment. `CD preparation` never runs it. |

## Owner setup checklist

Do not set the enable flags until all required steps below are complete and a staging build has been verified. These are remote owner settings; this code change does not modify GitHub, Vercel, or Neon settings.

### 1. Vercel staged deployment

1. Confirm the Marketplace Vercel Services project points at `longvan-startup/component-marketplace`, with the repository root as its project root and the current `vercel.json` services configuration.
2. Disable automatic deployments for every branch in the Vercel project's Git settings. The repository config sets `git.deploymentEnabled` to `false`; verify the Vercel project settings enforce it before enabling release. This also disables automatic PR previews. Vercel documents both this Git setting and staged production deployments via `--prod --skip-domain` followed by `vercel promote`:
   - <https://vercel.com/docs/project-configuration/git-configuration>
   - <https://vercel.com/docs/cli/deploying-from-cli>
3. Create separate Vercel tokens for the Marketplace project if the account supports that scope: `VERCEL_PREPARATION_TOKEN` as a repository secret for staging and `VERCEL_RELEASE_TOKEN` as a `production` environment secret for promotion. Keep both server-side and limited to the Marketplace team/project. They are used in different workflows so either can be revoked independently.
4. Add repository variables `VERCEL_TEAM_ID` (`team_…`) and `VERCEL_PROJECT_ID` (`prj_…`). Set `VERCEL_PREPARATION_ENABLED=true` only after a CI-green main commit can be staged with an empty deployment-alias list from `GET /v2/deployments/{id}/aliases` and metadata containing the same full SHA.

### Changing a production variable or the address

The Marketplace is served at `https://luva-ui.vercel.app`. The older `component-marketplace-theta.vercel.app` stays connected to Production and redirects there (307). Keep the redirect so old links keep working, and point nothing new at the old address. Before redirecting an address, release every client that still calls it, the admin app included.

A new variable value reaches production only through a new build. `CD preparation` reuses the staged deployment it already has for a commit, so change the variable before the commit is merged, or release the next commit.

To change the address, update `BETTER_AUTH_URL`, the Google and GitHub redirect URIs, `MARKETPLACE_URL` on the admin project, and `apps/admin/vercel.json`. A GitHub OAuth app takes one callback URL, so change it when the new build is promoted.

### 1b. Admin project

1. Create a second Vercel project in the same team from this repository with **Root Directory** `apps/admin`. Keep automatic deployments off, as for the Marketplace project.
2. Set its production environment variables: `API_MODE=live` and `MARKETPLACE_URL=https://<marketplace domain>`. Do not set `NEXT_PUBLIC_API_URL`: the browser must keep calling `/api/*` on the admin domain, which `apps/admin/vercel.json` forwards to the marketplace. The forward address in that file must match the marketplace domain.
3. On the Marketplace project, set `AUTH_TRUSTED_ORIGINS=https://<admin domain>` and release it. Never add the admin domain to `CORS_ORIGINS`.
4. Add the **repository** variable `VERCEL_ADMIN_PROJECT_ID` (`prj_…`), so both workflows read it. Make sure `VERCEL_PREPARATION_TOKEN` and `VERCEL_RELEASE_TOKEN` can access the new project. Until the variable exists, `CD preparation` skips the admin with a notice.

5. On the Marketplace project, set `ADMIN_URL=https://<admin domain>` before the build: old `/admin` links and the account menu redirect there. Without it `/admin` is a 404.

Sign-in works only on the domain in `AUTH_TRUSTED_ORIGINS`. A staged admin URL is another origin, so there only the sign-in page and the `401` from `/api/admin/stats` can be checked; check sign-in after promotion.

Release the API first when an admin change needs a new API route. To go back, promote the previous deployment of the admin project in Vercel; the marketplace is not affected.

### 2. Protected release workflow and Neon

1. Create the GitHub Environment named `production`; add Long and Văn as required reviewers. Keep branch restrictions limited to `main`.
2. Add environment variables `VERCEL_TEAM_ID` and `VERCEL_PROJECT_ID`. Leave `PRODUCTION_RELEASE_ENABLED` unset or `false` until the remaining setup is complete.
3. Add the environment secrets `VERCEL_RELEASE_TOKEN` and `PROD_DATABASE_URL`. `PROD_DATABASE_URL` must point to the Neon production database, never a local, test, or preview database. The release workflow fails its initial preflight if this secret is missing; a failed migration stops promotion. For `DB Migrate`, also add `DATABASE_URL_DIRECT` with the direct (non-pooled) URL of the same database. Database URLs belong in environment **secrets**, never in variables, which are stored as plain text. Optionally add the variable `API_HEALTH_DB_URL` (`https://luva-ui.vercel.app/api/health/db`); it is a public address, not a secret.
4. Confirm a staged deployment exists, the first migration is ready, and the Neon backup/restore path is confirmed. Only then set `PRODUCTION_RELEASE_ENABLED=true` and enable the dashboard action.

GitHub documents environment protection and required reviewers at <https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/control-deployments>.

### 3. VM staging (manual)

The release workflow still promotes Vercel. It does not SSH to a VM and it does not migrate from the container. `deploy/vps/compose.yaml` is the host contract for a later manual pull of an image that CD preparation already published.

1. Provision the Linux host, TLS reverse proxy, and a least-privilege GHCR reader outside this repository. Do not add SSH secrets here.
2. Copy `deploy/vps/` to `/opt/cmp-api`. Fill `.env` from `.env.example` on the host only (`chmod 600`). `API_IMAGE` must be a GHCR digest or `sha-<full commit>`. There is no mutable tag fallback.
3. `DATABASE_URL` is the Neon URL, never a local database. The container does not run migrations. Migrations stay in the `DB Migrate` and `Production release` workflows.
4. Compose refuses to start if `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, or `CORS_ORIGINS` is missing. The error names the variable and does not print the value. Do not paste `docker compose config` output; it expands secrets.
5. `CORS_ORIGINS` is a comma-separated exact-origin list. The API never reflects `*`.
6. Probes: the image `HEALTHCHECK` and the compose healthcheck both call `GET /health`. A load balancer may also call `GET /health/db` (`200` connected, `503` if the database is down or migrations are pending).
7. `restart: unless-stopped` is the supervisor contract, whether the host uses Compose or Dokploy. The process drains on `SIGTERM` and then closes the pool. A second systemd unit is not part of this file.
8. Compose sets `DB_POOL_MAX=10` and `DB_POOL_IDLE_TIMEOUT=20` unless the host `.env` overrides them. On Vercel the pool stays at 1 regardless of those variables.
9. Email and OAuth variables are optional passthrough. Leave them unset until those providers exist. Leave `MEMBERSHIP_MOCK_CHECKOUT_ENABLED` unset unless a demo explicitly needs mock checkout.

A live boot of this file on a VM was not run as part of the contract change. Do not treat a green CI run as that boot.

## Verification and rollback notes

- CI and the CD preparation build remain separate from promotion. Docker runtime smoke tests stay in `CI`.
- `workflow_dispatch` receives the expected SHA and Vercel deployment ID. When retrying a failure it also receives the failed run ID. The `target` input chooses the Vercel project; `vercel-admin` skips the database steps and does not need `PROD_DATABASE_URL`. The workflow validates the SHA and deployment against fresh GitHub and Vercel state and rejects duplicate or unconfirmed retries.
- Failed releases keep their GitHub Actions conclusion and Vercel deployment state visible. Retry only after inspecting the failed workflow logs and confirming whether the migration completed. If `PROD_DATABASE_URL` is unset, the release fails during its first preflight step, before checkout, migration, or Vercel promotion; configure the production Neon URL before dispatching a release.
- Vercel promotion uses the staged deployment and does not rebuild it. Vercel rollback remains an owner action from the Vercel deployment dashboard or CLI.
- A failed migration check or `/health/db` probe does not undo anything: the migration has already run, and in `Production release` the new deployment is already live. `migrations_pending` means the live API reads a database without this release's migrations, so compare the database URLs first. `unreachable` means the API cannot connect.
- If a database migration has applied, from either workflow, but Vercel promotion fails, do not blindly rerun or roll back the database. Inspect the migration journal and apply a compatible follow-up or restore plan with the database owner.
