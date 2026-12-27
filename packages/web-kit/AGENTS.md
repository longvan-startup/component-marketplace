# packages/web-kit — Shared web app rules

What more than one web app needs: UI primitives, design tokens, theme, language
switch, logo, session, HTTP client and catalog art. Repo-wide rules live in the root
`AGENTS.md`; the UI rules in `apps/web/AGENTS.md` apply here too. Owner:
@DaoDungVan.

## Scope

- Move code here only when a second app uses it. Page code stays in its app.
- Never import from `apps/*` (CI-enforced: `bun run boundary`). The only internal
  dependency is `@marketplace/shared`.
- `src/catalog/stone-skip/` and `src/catalog/stacked-bars/` are the released component
  sources, compared byte for byte with `apps/api/registry` by `scripts/*-release.test.ts`.
  A change there needs a new registry release.
- `src/catalog/stage/` draws pictures from `/demo/*`, so each app keeps them in `public/demo/`.
- A new module needs an entry in `exports` of `package.json`. Apps import it by
  package name, for example `@marketplace/web-kit/ui/button`.
- Text shown by the kit itself goes in `src/i18n/messages.ts`, vi and en. Page
  text stays in the messages of each app.
- An app that uses the kit adds it to `transpilePackages`, imports
  `styles/tokens.css` after Tailwind, and lists `packages/web-kit/src` as a
  Tailwind `@source`.

## Quality gates

- `bun run --cwd packages/web-kit typecheck`
- `bun run lint`, `bun test`, and the build of every app that uses the kit
