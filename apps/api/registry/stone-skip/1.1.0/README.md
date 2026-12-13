# Stone Skip 1.1.0

Copy all eight files (`stone-skip.tsx`, `stone-skip-scene.tsx`, `stone-skip-backdrop.tsx`, `stone-skip-effects.tsx`, `stone-skip-hud.tsx`, `stone-skip-config.ts`, `stone-skip-physics.ts`, `stone-skip.css`) into one directory. The component imports its own stylesheet. It needs React 19 and has no other runtime dependency.

```tsx
import { StoneSkip } from './stone-skip'

export function RiverDemo() {
  return <StoneSkip power={100} skips={3} labels={{ prompt: 'Pull the stone back and let go.' }} />
}
```

Pull the stone back from the bank and let go. While you drag, a dotted guide shows the predicted path, each bounce point and where the stone will sink, and the score panel shows the skips that throw will make. Every bounce leaves a ripple and a few droplets. The panel keeps the best run. `power` is clamped to 50–160 and `skips` to 0–4.

The throw button under the scene works with Enter and Space, so the component is usable without a pointer. `labels` overrides any visible or screen reader text; the defaults are English. With `prefers-reduced-motion`, the stone goes straight to its final point with no flight animation. Nothing animates while the scene is idle.

`stone-skip-scene.tsx` also exports `StoneSkipScene`. Without handlers it renders a still dusk scene, which works as a poster; pass `fit="cover"` to fill a box of any ratio. Colours of the frame and score panel live in `--luva-ss-*` custom properties on `.luva-stone-skip`.

Changes from 1.0.0: a dusk scene with sky, sun and a sloped bank, the predicted path while aiming, a score panel with best run and power bar, splash droplets, a stone trail and English default text with a `labels` prop.

The interaction is adapted from Bencho's MIT-licensed Slingshot. Its original license notice is in `THIRD_PARTY.md`. This release includes no Bencho marks or photographs.
