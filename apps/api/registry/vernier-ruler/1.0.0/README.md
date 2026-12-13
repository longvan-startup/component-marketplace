# Tactile Vernier Ruler 1.0.0

Swiss brushed-aluminum optical scale with inertial drag physics, Gaussian tick magnification under a vermilion needle, rolling odometer digits, and optional 2ms mechanical click synthesis.

```tsx
import { TactileVernierRuler } from './vernier-ruler'

export function LensFocalControl() {
  return <TactileVernierRuler friction={90} magnify={14} />
}
```

Requires React 19 and Tailwind CSS v4. Zero external runtime dependencies. MIT licensed.
