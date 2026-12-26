# packages/cli — `luva-ui` CLI rules

Thin wrapper that hands component installs to `npx shadcn@latest add`. It is
published to npm on its own. Repo-wide rules live in the root `AGENTS.md`.

## Scope

- Zero runtime dependencies and zero internal imports: nothing from `apps/*` or
  `@marketplace/*` — CI-enforced (`bun run boundary`). Use Node builtins.
- Talk to the API only through its public HTTP endpoints. A change to the
  device login or registry routes in `apps/api` must be checked against this
  package.

## Safety

- Run child processes with an argument array and `shell: false`. Never build a
  shell command by joining strings.
- `components.json` only ever gets the `${LUVA_TOKEN}` placeholder, never a
  token. Tokens from `login` go to the user's credentials file (mode `0600`).
- Never print a token, not even in an error message.

## Quality gates

- `bun run --cwd packages/cli typecheck` and `bun run --cwd packages/cli build`
- `bun test packages/cli`
- `bun run lint` and `bun run boundary`
