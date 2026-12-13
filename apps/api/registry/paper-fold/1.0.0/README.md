# Paper Fold Sheet 1.0.0

Three-panel 3D folded ivory paper sheet with live pointer vertical scrubbing and angle-driven Lambertian crease shading.

```tsx
import { PaperFoldSheet } from './paper-fold'

export function OrderReceiptFold() {
  return <PaperFoldSheet shade={34} stiffness={16} />
}
```

Requires React 19 and Tailwind CSS v4. Zero external runtime dependencies. MIT licensed.
