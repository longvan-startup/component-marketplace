# e2e — browser tests

Playwright tests for the few flows that must never break: sign-up and sign-in,
opening a component, favorites. Repo-wide rules live in the root `AGENTS.md`.

## Run

- `bun run test:e2e` builds the API and web app, then runs every test.
- After that, `bunx playwright test` alone reruns the tests. Use the full command
  again when `apps/web` or `apps/api` changed, or after `bun run verify`, which
  rebuilds the web app with mock data.
- Needs `TEST_DATABASE_URL` on a local Postgres. Each run drops and recreates
  the database `marketplace_e2e` on that server.

## How it works

`support/serve.ts` starts the built API and web app behind one address, like the
rewrites in `vercel.json`. The API runs with `NODE_ENV=development`, so it logs
verification links instead of emailing them; `support/account.ts` reads them.

## Writing a test

- Name files `*.e2e.ts`. `bun test` would run `*.test.ts` and `*.spec.ts`.
- Find elements by role or label, with the text from `messagesFor('vi')`, so a
  copy change does not break the test.
- Import `test` from `support/test.ts`; it gives each test its own client address,
  so the API rate limit does not carry over. Give each test its own user too
  (`signInNewUser`). Tests share one database.
- No fixed waits and no retries: wait for the visible result with `expect`.
- Add a test only for a main flow. Everything else belongs in `bun test`.
