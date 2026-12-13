# Vinyl Sleeve Player 1.0.0

Bauhaus / Braun-inspired turntable with hover disc lift, physical stop -> tonearm lift -> record swap -> tonearm drop choreography, and 4 RPM-coupled Web Audio vinyl genres with synthesized stylus SFX.

```tsx
import { VinylSleevePlayer } from './vinyl-sleeve'

export function StudioListeningShelf() {
  return <VinylSleevePlayer rpm={33} lift={24} />
}
```

Requires React 19 and Tailwind CSS v4. Zero external runtime dependencies. MIT licensed.
