# Stone Skip 1.0.0

Copy `stone-skip.tsx`, `stone-skip-scene.tsx`, `stone-skip.css`, and `stone-skip-physics.ts` into the same directory. The component uses React 19 and has no runtime dependency beyond React.

```tsx
import { StoneSkip } from './stone-skip'
import './stone-skip.css'

export function RiverDemo() {
  return <StoneSkip power={100} skips={2} />
}
```

Pull the stone backward and release it toward the water. The initial pull sets the direction and force. Each shallow water impact can skip the stone again, with velocity reduced after each bounce. `power` is clamped to 50–160 and `skips` to 0–4.

Use the “Ném thử” or “Ném lại” button for keyboard operation; both support Enter and Space. The component respects `prefers-reduced-motion`. Provide the surrounding page layout and keep the 8:5 scene ratio for the most predictable pointer mapping.

The interaction is adapted from Bencho's MIT-licensed Slingshot. Its original license notice is in `THIRD_PARTY.md`. This release includes no Bencho marks or photographs.

The riverbank, water, and stone use muted natural tones so the flight path and ripples remain distinct. Luva violet is reserved for the pulled-back tension line. The fixed 8:5 scene keeps pointer coordinates aligned with the physics space.
