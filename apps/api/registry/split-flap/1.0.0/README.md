# Split-Flap Board 1.0.0

Matte-steel Solari mechanical split-hinged departure board with cascading 3D leaf flips and custom user text input.

```tsx
import { SplitFlapBoard } from './split-flap'

export function StatusDepartureBoard() {
  return <SplitFlapBoard flipMs={75} cascade={32} />
}
```

Requires React 19 and Tailwind CSS v4. Zero external runtime dependencies. MIT licensed.
