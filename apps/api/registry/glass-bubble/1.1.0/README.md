# Glass Bubble 1.1.0

Optical crown-glass refraction sphere built with a radial spherical convex displacement map (`glass-lens-map.ts`), center optical magnification, subtle chromatic bevel dispersion, caustic bounce shadow, and live coordinate/IOR HUD.

```tsx
import { GlassBubble } from './glass-bubble'
import './glass-bubble.css'

export function ProjectPreview() {
  return (
    <GlassBubble
      image="/images/project.jpg"
      label="Project image"
      instructions="Drag the sphere or use arrow keys. Home resets."
      resetLabel="Reset position"
      formatPosition={(x, y) => `Position ${x}%, ${y}%`}
    />
  )
}
```

Requires React 19. Zero external runtime dependencies. MIT licensed.
