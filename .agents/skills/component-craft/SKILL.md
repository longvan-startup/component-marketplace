---

name: component-craft
description: Use when creating or redesigning any standalone marketplace component inside packages/registry/src/. Enforces buyer utility and composable API verification, archetype divergence, physical anchoring, anti-AI-tell bans, batch isolation, and visual self-critique.
---

# Component Craft

Standalone components in `packages/registry/` are sold as individual crafted
artifacts. Follow `packages/registry/AGENTS.md` and run all six phases below
before declaring a component finished. Never copy shell markup from neighbor
folders.

## Phase 0 — Product Utility, Business & Technical DX Audit (Before Visual Design)

1. **Necessity / Buyer-Install Gate:** Ask _"Who actually installs this into a
   shipped product, and what real screen does it drop into?"_ If the artifact is
   a hardcoded toy diorama, fake hardware costume with fixed `+35`/`+20`
   buttons, or novelty showcase no real engineer would embed, stop and either
   flag it to the user for retirement/unpublish or re-architect its public API
   before touching CSS.
2. **Business & Product Lens:**
   - Name the concrete product screen (checkout, 2FA modal, settings, trading
     ladder, music player, hero background, gallery) where a buyer embeds this
     component.
   - **Zero demo scaffolding leaked into buyer mode:** Demo-only helpers (such
     as `"Use valid code"` / `"Test mismatch"` buttons in OTP,
     `Delete | Deploy | Payout` scenario tabs in Hold-to-Confirm, fake price
     simulators in Order Book, or floating control bars on backgrounds) MUST
     automatically step aside or hide via props when a consumer wires real
     production handlers or data (`onVerify`, `onConfirm`, `bids`/`asks`,
     `readOnly`, `hideControls`).
3. **Technical / Developer DX Lens:**
   - **Real data injection:** Never trap a buyer inside hardcoded demo arrays or
     mock generators. Every data, media, chart, globe, weather, or folder
     component MUST accept optional consumer data props (`items`, `accounts`,
     `bids`/`asks`, `slides`, `audioUrl`, `beforeImageUrl`, `markers`,
     `weather`/`humidity`/`windKmh`) and fall back to sample data only when
     omitted.
   - **Controlled, uncontrolled, and async contracts:** Interactive controls
     support `value`/`defaultValue`/`onChange`,
     `checked`/`defaultChecked`/`onCheckedChange`, and async flows
     (`onVerify?: (code: string) => boolean | Promise<boolean>`,
     `onConfirm?: () => void | Promise<void>`).
   - **Background overlay slots:** Full-bleed background canvases (`*-grid`,
     `*-ripple`, `*-globe`) accept `hideControls?: boolean` and
     `children?: ReactNode` so engineers can wrap real hero/section content
     directly over them.
   - **Production usage snippets:** `demo-guides` usage code must demonstrate
     real consumer wiring (data props, async callbacks, or standalone
     primitives), not just `<Demo />`.
4. **Composable Primitives vs. Monolithic Toy:** Any component whose name or
   role promises reusable controls (`*-controls`, `*-buttons`, `*-kit`, or
   micro-UI primitives) MUST export individually importable primitives with
   standard controlled/uncontrolled React props (`onClick`, `value`/`max`,
   `checked`/`defaultChecked`/`onCheckedChange`, `variant`, `size`, `disabled`,
   `className`). The default registry export (`exportName`) composes those real
   primitives into a clean interactive preview, and the usage guide shows
   consumers importing the individual primitives.
5. **No Costume Hardware Shells:** Never wrap a reusable UI kit inside a fake
   plastic handheld console, speaker grille, or decorative bezel just to look
   visually different from AI templates. Earn visual distinction through
   authentic craft grammar (stepped pixel borders, surface physics, typography,
   color polarity, tactile mechanical feedback) without sacrificing real-world
   installability.

## Phase 1 — Neighbor Audit (Anti-Repeat Scan)

1. Read `packages/registry/registry.json` and inspect the `meta.json` `design`
   block (if present) of the **last 5 entries** plus any sibling in the same
   `category`.
2. Record a short anti-repeat list in your working notes before designing:
   - Forbidden `archetype` values (do not match either of the last 2 new
     components).
   - Required `previewTheme` polarity (if the last 2 new components set
     `previewTheme: "dark"`, this component MUST use `"light"`).
   - Dominant hue and radius grammar to stay away from.

## Phase 2 — Physical Anchor & Archetype Divergence

Choose **one** concrete real-world object, print artifact, or physical device
as `design.anchor` (for example: _80mm thermal receipt on warm newsprint_,
_Braun ET66 matte calculator_, _E-Ink transit departure slate_, _Risograph
zine spread_, _brushed aluminum stopwatch_).

Pick **one** canonical `design.archetype`:

- `swiss-editorial`
- `warm-paper`
- `industrial-hardware`
- `neo-brutalist`
- `daylight-minimal`
- `retro-lcd-eink`
- `optical-glass`
- `horology-metal`
- `tactile-toy`
- `pro-monolith`
- `generative-canvas`
- `photo-editorial`

Write the full `design` object into `packages/registry/src/<slug>/meta.json`
**before** writing any JSX. First pass the **Buyer-Install Test**: _"If I were
shipping a real product in this domain, would I run `npx luva-ui add <slug>`
and keep this component untouched in my app?"_ If it feels like novelty art
instead of usable software, rethink the anchor.

```json
"design": {
  "archetype": "warm-paper",
  "anchor": "80mm thermal receipt on matte newsprint",
  "previewTheme": "light",
  "previewBg": "#ebe7de",
  "previewBare": false,
  "previewFullBleed": false,
  "palette": ["#faf8f2", "#1e2022", "#b33a2b"],
  "surface": "matte cotton paper with serrated bottom edge and subtle grain",
  "typography": "tabular serif totals paired with crisp grotesk labels",
  "signatureDetail": "perforated tear-off edge and stamp ink feedback"
}
```

## Phase 3 — Anti-AI-Tell Hard Bans

- **No Demo-Chrome Sandwich:** Never wrap the component in a top `ALL-CAPS`
  tracked monospace eyebrow + corner `Sound: On` pill + bottom centered mono
  instruction hint (`m.hint`). Move demo controls, presets, and toggles to
  `meta.json` `knobs` (rendered externally by `DemoBench`).
- **No decorative `01 / 02 / 03` numbering** on non-sequential items, and no
  uppercase `WORD · WORD` middle-dot chrome.
- **No LLM cliché names or tech-manual copy:** Avoid `Kuro Atelier`,
  `Nōma Space`, `Vespera Private`, `Helios Compute`, `Northstar Cloud`,
  `Kyoto Rain Study`, `Zurich Grid 04`, `Midnight Analog Tape`,
  `Luva Sound Lab`, `Luva Studio`, `Luva Private`. Never put `Web Audio`,
  `real-time FFT`, or `60fps` inside consumer-facing UI text.
- **No fake geometric art:** Never draw circles/triangles/hexagons SVG stand-ins
  or CSS dot-grid comic panels where real photography or illustration belongs.
  Use real assets mirrored under `apps/web/public/demo/` and
  `apps/admin/public/demo/`.
- **No Luva violet bleed or legacy shell:** Never hardcode `#7c3aed` without a
  written `design.brandAccentReason`. Never copy `rounded-[22px]` +
  `bg-[#111218]`/`#121319` + `shadow-[0_20px_48px]`.
- **Coherent font pairing:** Inherit `var(--font-sans)` with
  `lining-nums tabular-nums` for functional UI, keypads, tables, and money.
  Never fall back to clunky OS serifs (`Cambria`, `Times New Roman`) on
  functional widgets and never mix serif keycaps with sans-serif buttons/tabs.
- **Real protocols, zero fake money/QR:** Payment, banking, QR, OTP, and math
  components must use real standards (e.g. EMVCo / NAPAS 247 TLV, CRC16-CCITT,
  and real ISO/IEC 18004 QR with a 4-module quiet zone), never fake hash grids.
  Clearly mark default demo accounts as sample data.
- **Bespoke surface physics in `<slug>.css`:** Prefer a companion stylesheet
  with layered contact + ambient shadows, 1px directional specular edge
  highlights, subtle grain/material texture, and an intentional radius grammar
  - typography voice rather than flat repeated Tailwind utility cards.

## Phase 4 — Batch Isolation

- Keep PRs to **1–2 new components**.
- If a task genuinely asks for more than one component, build each one in a
  separate subagent or clean session with an explicit brief assigning distinct
  `archetype` and `previewTheme` values so context never bleeds across items.

## Phase 5 — Mandatory Visual Self-Critique Gate

Before finishing, run:

```sh
bun run registry:codegen
bun run previews:capture -- http://localhost:3000 --only=<slug>
bun run verify:rules
```

Then visually open `apps/web/public/previews/<slug>.webp` alongside **3
recent previews** and verify every point:

1. **Silhouette test:** Outer shape, padding, and composition visibly differ
   from its neighbors (not another dark rounded card).
2. **Luminance & palette test:** Clear contrast against recent previews; no
   unjustified violet bleed.
3. **Zero AI-smell test:** Looks like it was lifted straight from a real
   shipped product, with no demo-chrome sandwich or lab-specimen jargon.
4. **Caption-to-image test:** Every title, alt, and caption matches what the
   rendered pixels actually show.
5. **Dual-theme, typography, real protocol & iframe safety:** Verify coherent
   font pairing, light and dark contrast (WCAG AA), real protocol integrity
   (e.g. decodable QR payload), no `<form>`/`type="submit"`, `min-w-0` on
   grid/flex wrappers, narrow mobile bounding boxes, and
   `prefers-reduced-motion` support.
6. **Composable API & buyer utility test:** Verify buyers can import and wire
   individual primitives or controlled props directly into a real app screen
   without stripping out toy shells or hardcoded demo chrome.
