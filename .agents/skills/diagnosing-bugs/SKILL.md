---

name: diagnosing-bugs
description: Find the cause of a bug or a slowdown in component-marketplace before changing code. Use when something is reported as broken, failing, flaky, or slow and the cause is not already proven.
---

# Diagnosing Bugs

The order matters: a command that shows the bug, then the cause, then the fix. Reading code to build a theory before that command exists is the mistake this skill prevents.

**Redact first.** Commands, logs and captured requests can hold tokens, cookies and connection strings. Write `<REDACTED>` in their place, keep credentials in environment variables, and quote only the lines that matter. Look at production read-only, and ask before anything that changes it.

## 1. Get one command that goes red

Find the cheapest command that shows the exact symptom the user described:

1. A test next to the module: `bun test <file>`.
2. An integration test, with `TEST_DATABASE_URL` and `TEST_REDIS_URL` set. Without them these tests skip and look green.
3. `curl` against a local API, or the packed CLI started through `npx`.
4. A browser test: `bun run test:e2e`.
5. The same input on the old and the new version, compared. When an older commit worked, `git bisect run` the command.

Done when you have **run** the command and it is:

- **red on this bug**, not on a different failure nearby;
- **repeatable**: for a flaky bug, loop it until it fails often enough to test against;
- **fast**: seconds, and without a person clicking.

Match the real environment when the bug needs it: a production build instead of the dev server, Node instead of Bun, the live API mode instead of mock.

If you cannot get there, stop. Say what you tried and ask for what is missing: access, a redacted log, or steps to reproduce.

## 2. Shrink it

Remove inputs, data and steps one at a time and rerun after each. Stop when removing anything else turns it green. What is left points at the cause and becomes the regression test.

## 3. Rank causes, then test them

Write three to five possible causes, most likely first. Each needs a prediction: "if X is the cause, changing Y makes the bug disappear". Drop any that predicts nothing. Share the list when the user is around, but do not wait for an answer.

Change one thing at a time. Give temporary log lines one shared prefix, such as `[DEBUG-a4f2]`, so one search finds them all. For a slowdown, measure before you change anything: count the requests and queries, time them, read the query plan.

After two deliberate fixes without progress, go back to step 1, as the root `AGENTS.md` says.

## 4. Lock it, then fix it

1. Write the regression test where the bug really happens. If a test there is not possible, report that as a finding instead of adding a shallow test that proves nothing.
2. See it fail on the unfixed code. If you broke the code on purpose to see red, run `git diff` to confirm that the edit is really there.
3. Fix the cause at the layer that owns it. In someone else's domain, report it with the command from step 1.
4. See the test pass, then rerun the command from step 1 on the original case.

## 5. Close

- Remove every temporary log line and throwaway script.
- State the proven cause in the commit and PR, with the result before and after.
- If the same kind of bug can come back in another place, add a rule to `scripts/verify-repo-rules.ts`.

Adapted from [mattpocock/skills](https://github.com/mattpocock/skills) `diagnosing-bugs` (MIT).
