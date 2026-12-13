# Metallic Identity Card 1.0.0

Physical 3D tilt card with damped spring inertia, directional specular metallic sheen, 180-degree flip, hold-to-reveal CVV, and three material presets (Titanium Bank, Studio ID Badge, Private Gold).

```tsx
import { MetallicIdentityCard } from './metallic-card'

export function MemberPassCard() {
  return <MetallicIdentityCard tilt={15} sheen={78} />
}
```

Requires React 19 and Tailwind CSS v4. Zero external runtime dependencies. MIT licensed.
