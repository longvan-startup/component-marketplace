# packages/registry — Standalone component rules

Domain rules for portable marketplace components under `packages/registry/`.
Repo-wide safety lives in the root `AGENTS.md` (+ `docs/ENGINEERING.md`).
Owners: @DaoDungVan (visual/frontend craft) + @NguyenTuMinhLong (registry/API).

## Scope & boundaries (`bun run boundary`)

- Zero internal `@marketplace/*` imports inside `packages/registry/**` so every
  component installs cleanly into consumer apps.
- Do not import from `apps/web/**`, `apps/api/**`, or `packages/web-kit/**`.
  Share helpers only through `../_shared/<helper>` and declare them in
  `registryDependencies`.
- Never use `<form>` or `type="submit"` inside runtime components
  (`DemoBench` iframes run `sandbox="allow-scripts"` without `allow-forms`).
- Keep new non-test source files at or below 200 lines (`docs/ENGINEERING.md`).

## Required skill

This repository is public. A new Pro component goes to the private repository
luva-pro, never here; see `docs/PRO_SOURCE.md`. The pre-commit hook and CI refuse it.

Before creating or redesigning any component under `packages/registry/src/`,
load `.agents/skills/component-craft/SKILL.md`. Do not skip its neighbor audit,
physical anchor brief, or post-capture visual self-critique.

## Mandatory craft rules (anti-homogeneity & anti-AI-tell)

1. **Zero Luva brand bleed & zero legacy shell.** Do not default to Luva's
   site violet (`#7c3aed`, `#8b5cf6`, `#a78bfa`) without a written
   `design.brandAccentReason` in `meta.json`. Never reuse the legacy wrapper
   `rounded-[22px]` + `bg-[#111218]`/`#121319` + `shadow-[0_20px_48px]`.
2. **Pure object, no demo-chrome sandwich.** Render the real UI artifact a
   buyer embeds in their product. Do not bake top tracked-out `ALL-CAPS`
   monospace eyebrows, non-sequential `01 / 02 / 03` grid numbers, decorative
   middle dots (`·`), corner `Sound: On` pills, or centered bottom monospace
   instruction hints (`m.hint`) into the component. Put demo toggles, presets,
   and parameter controls in `meta.json` `knobs` (owned by `DemoBench`).
3. **No batch context contamination.** Never copy shell markup or Tailwind
   class strings from neighbor folders in `packages/registry/src/`. Limit each
   PR to **1–2 new components**. When building more than one component, run
   each in its own subagent or session with contrasting `design.archetype` and
   `design.previewTheme`.
4. **Physical anchor & bespoke surface craft.** Every new component MUST
   declare a `design` block in `meta.json` anchored to a concrete real-world
   object, print artifact, or hardware piece (`design.anchor`). Prefer a
   companion `<slug>.css` for real surface lighting, layered contact + ambient
   shadows, subtle grain/texture, and intentional typography instead of flat
   `Inter` + `JetBrains Mono` defaults.
5. **Zero fake art.** Components centered on photography, manga/comics, book
   covers, or album art MUST use real visual assets (mirrored under
   `apps/web/public/demo/` and `apps/admin/public/demo/`, checked by
   `scripts/demo-pictures.test.ts`). Never substitute 5-line geometric
   circle/triangle SVGs or CSS dot-grid `"WHOOSH"` boxes for real artwork.
6. **Native theme & canvas first.** Design around the component's strongest
   native `design.previewTheme` (`light` or `dark`) and `design.previewBg`
   instead of assuming dark `#09090b`. Both `light` and `dark` modes must
   still meet WCAG AA contrast.
7. **Mandatory visual self-critique.** After running
   `bun run previews:capture`, open `apps/web/public/previews/<slug>.webp`
   beside 3 recent previews to verify distinct silhouette and palette, exact
   caption-to-image accuracy, and zero AI-tells before reporting done.
8. **Buyer POV (shippable, not novelty art).** Design from the buyer's chair:
   would a real engineer run `npx luva-ui add <slug>` and leave it in their
   production app? Avoid costume gimmicks on everyday functional widgets
   (forms, banking, checkout, controls).
9. **Coherent typography & font hygiene.** Match fonts to the real product
   domain. Never use clunky OS serif fallbacks (`Cambria`, `Times New Roman`)
   on numeric keypads, fintech amounts, tables, or controls, and never mix
   serif numerals inside sans-serif buttons/tabs. Inherit
   `var(--font-sans, ui-sans-serif, system-ui, sans-serif)` with
   `lining-nums tabular-nums` for functional UI and money; add a second
   typeface only when the physical anchor genuinely warrants it.
10. **Real functional protocols (zero fake money/QR/crypto).** Banking,
    payment, QR, OTP, and calculation components must implement the real
    standard (for example: EMVCo / NAPAS 247 TLV + CRC16-CCITT + real ISO/IEC
    18004 scannable QR with a 4-module quiet zone) instead of decorative hash
    grids. Label any default demo account clearly as sample data.
11. **Composable real-world API (no monolithic toy boxes).** Multi-control kits
    (`*-controls`, `*-buttons`, `*-kit`) and reusable UI widgets must export
    individually importable primitives with standard React props (`onClick`,
    `value`/`onChange`, `checked`/`onCheckedChange`, `variant`, `size`,
    `disabled`, `className`). Never ship a closed decorative hardware toy shell
    (such as a hardcoded handheld console with fixed `+35`/`+20` buttons) as a
    control kit; the default `exportName` only showcases the real exported
    primitives together.
12. **Utility audit before redesigning legacy items.** Before redesigning any
    legacy component, run Phase 0 of `.agents/skills/component-craft/SKILL.md`.
    If a component has no credible real-world install use case, report it and
    ask the user whether to re-architect its API or retire/unpublish it rather
    than reskinning a toy.
13. **Business & Technical DX readiness (real data + clean consumer mode).**
    Every component must accept real consumer data and callbacks (controlled +
    uncontrolled, async verification/confirmation where relevant, real
    `audioUrl`/`imageUrl`/`bids`/`asks`/`items`/`markers`, and `hideControls` +
    `children` overlay slot on background canvases) and automatically suppress
    demo-only helper buttons, scenario tabs, or mock simulators when wired for
    production.

## Logic contract (`contract` in `meta.json`)

Every new component declares what it must get right. The schema is
`packages/registry/src/contract-meta.ts`; `scripts/verify-registry-contracts.ts`
checks it in `bun run verify:rules`.

- **Rules state outcomes, never looks.** "Success shows only after the app
  confirms" is a rule. "The button is green" is not. Layout, motion, sound and
  wording stay free.
- **`risk` sets the strictness.** `money` and `auth` need every field, `truth:
  "server"`, a linked standard, and allow no exceptions. `destructive` and
  `data` need behaviour fields. `visual` needs only `job`, `risk` and `inputs`.
- **Every rule has a test in the component folder** whose title starts with the
  rule id: `test('QR-01 rejects an unknown bank', ...)`. The common rules `C-01`
  to `C-04` that apply to the risk need one too.
- **Exceptions** (`destructive` and `data` only) lift one common rule:
  `"exceptions": [{ "rule": "C-03", "reason": "..." }]`. The other owner approves
  the reason in the PR.
- **`money` and `auth` rules need a second person.** The gate proves that a test
  names each rule, not that the rule or the test is right. The reviewer compares
  the rules with the linked standard.
- Components in `CONTRACT_PENDING_SLUGS` predate this rule. Never add a slug.
  Remove a slug in the PR that writes its contract.

## Automated guard & quality gates

`scripts/verify-registry-diversity.ts` enforces the `design` block, legacy
shell ban, brand-bleed ban, chrome-sandwich ban, AI-cliche copy ban,
`font-hygiene`, `composable-kit-api`, and batch archetype/theme rotation on
every slug outside `LEGACY_GRANDFATHERED_SLUGS`. Never add new slugs to that
legacy set; remove a slug when redesigning it.

`scripts/verify-registry-releases.ts` fails when a component source differs from
the release that users install. After changing a component, run
`bun run registry:release <slug> <new version>`, set `latestVersion` in
`registry.json`, and run `bun run registry:codegen`. Never edit or re-package a
version that is already on `main`: CI and the production sync both refuse it.

Run before declaring done:

- `bun run verify:rules` (includes `verify-registry-diversity.ts`)
- `bun run registry:codegen`
- `bun run --cwd packages/registry typecheck`
- `bun run typecheck`
- `bun run lint`
- `bun run boundary`
- `bun test`
