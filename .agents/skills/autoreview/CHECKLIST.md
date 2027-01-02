# Autoreview checklist

Bug patterns for the Standards axis that no gate catches. Most come from a bug fixed in this repo; the commit or issue is named so you can read the whole case. Use only the sections the diff touches.

## API and auth

- **CORS covers the method.** A new `PUT`, `PATCH` or `DELETE` route works from another origin only when `Access-Control-Allow-Methods` in `apps/api/src/index.ts` lists it (`b720fd1`).
- **Better Auth is the only owner of sessions.** No second session check, user table, or token parser.
- **Permission goes through `can(role, permission)`** from `@marketplace/shared`, never through a comparison of role names.
- **Logs carry no raw error.** In production, log through `formatSafeLogError` (`apps/api/src/log-redact.ts`). A driver's message can contain the connection string (`9247490`).
- **Drafts stay private.** Every public catalog query filters on `isPublished`, including detail, search, favorites and counts.

## Data

- **List and total agree.** `items` and `total` come from two queries. Both need the same filters and joins, or paging is wrong.
- **Each query parameter is used.** A parameter that the schema accepts and the query ignores answers 200 with unfiltered data.
- **No select-then-insert.** Two requests at once both find nothing. Use one `INSERT ... ON CONFLICT` and check that the unique index it needs is in a migration.
- **Existing rows in every state.** Follow an update for a row that is canceled, expired or deleted, not only for the active one (`b720fd1`: checkout on a canceled plan said active and changed nothing).
- **Work finishes before the response.** On Vercel a promise nobody awaits can be dropped (`9f95942`).
- **One person's data stays theirs.** State kept on the device before sign-in does not move to the next account that signs in (`c340a81`).

## Migrations and releases

- **Rename is not drop and add.** Read the generated SQL in `packages/db/drizzle/`.
- **Old code meets the new schema.** Migrations can reach production before the new API does, so the release that is live must still work.
- **Catalog data reaches production** only through a migration or the `registry:sync` step of the release. A row that exists only in a local seed is a 404 for users (`860dd71`).

## Web

- **A cached fetch sends the same headers every time.** Next puts them in the cache key, so a random or per-user header turns the cache off (`59906e9`).
- **The live platform can do it.** Vercel does not keep the chat socket open and limits request size. A feature that needs either has a fallback (`be01b47`).
- **Failure is visible.** A failed request shows what happened and offers a retry.

## External services

- **Limits and pages.** A list from GitHub or another API stops at a maximum without an error. Check what happens above it (`99d2032`: 300 files).
- **The connection comes back.** After a short outage a client reconnects without a restart (`2c3628a`).

## CLI and registry

- **Run it the way users do.** Test the packed CLI through `npx`, and an install in an empty project (`9b3a009`, `49ce9ce`, `a1935ca`).

## Tests

- **The test can fail.** It goes red without the change. An expected value copied from the code's own calculation proves nothing.
- **A mock behaves like the real thing.** Take its answers from a recorded response, the types, or the docs, not from what the code hopes to get.
- **Skipped is not passed.** Integration tests skip themselves without `TEST_DATABASE_URL` and `TEST_REDIS_URL`. Look at the skip count (`532022c`).
- **The runtime matches.** Bun can hide a bug that Node shows (`9b3a009`).

## CI and workspaces

- **A new workspace is wired everywhere:** both Dockerfiles copy its `package.json` (`a7b5aef`), and boundary, typecheck, test and build cover it (`532022c`).
- **A new gate runs in CI.** A script that no workflow calls protects nothing.
