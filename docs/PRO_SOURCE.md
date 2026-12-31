# Pro source

New Pro components live in the private repository `longvan-startup/luva-pro`. This repository is public, so any Pro code pushed here can be copied for free. The 16 Pro components in `PUBLIC_PRO_SLUGS` (`scripts/pro-source.ts`) were public before the split and stay here.

## Layout of luva-pro

- `registry.json`: same format as `packages/registry/registry.json`, Pro items only.
- `src/<slug>/`: source, `meta.json`, tests, and `LICENSE.txt`.
- `releases/<slug>/<version>/`: packaged releases. A release never changes.

## How the code gets into a build

`pro-source.json` pins one commit of luva-pro. `null` means no private component yet. The staging build (`cd.yml`) and the production release (`release.yml`) check out that commit with the secret `LUVA_PRO_DEPLOY_KEY`, a read-only deploy key, and run `bun run registry:pro merge`. After the merge the build, the API and `registry:sync` read the Pro components like any other.

Pull request CI and a normal checkout never have the private code. The API image on GHCR does not contain it either.

## Add or change a Pro component

1. Preview in a throwaway worktree: `bun run registry:pro merge ../luva-pro`, then `bun run dev:web`. Do not commit that worktree. The pre-commit hook and CI refuse it (`bun run registry:pro check`).
2. In luva-pro, edit `src/<slug>` and set `latestVersion` in its `registry.json`.
3. Package it: `bun run registry:pro release ../luva-pro <slug> <version>`. Commit and merge in luva-pro.
4. Open a PR here that sets `commit` in `pro-source.json` to the full SHA of that merge.

## Limits

The live demo sends compiled code to the browser, and a paying customer has the source. The licence covers those cases, not this setup.
