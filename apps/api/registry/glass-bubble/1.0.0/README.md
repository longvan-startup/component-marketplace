# Glass Bubble 1.0.0

Copy `glass-bubble.tsx`, `use-glass-bubble-position.ts`, and
`glass-bubble.css` into the same directory. The component uses React 19 and
needs no other runtime dependency. Pass an image URL from your project; the
bubble refracts that image while it moves.

```tsx
import { GlassBubble } from './glass-bubble'
import './glass-bubble.css'

export function ProjectPreview() {
  return (
    <GlassBubble
      image="/images/project.jpg"
      label="Project image"
      instructions="Drag the sphere or use the arrow keys. Press Home to reset."
      resetLabel="Reset position"
      formatPosition={(x, y) => `Position ${x}%, ${y}%`}
    />
  )
}
```

`size` controls the sphere diameter from 100 to 280 pixels. `bend` adjusts
refraction from 0 to 100, and `corner` rounds the image frame from 0 to 60
pixels. Keyboard users can move the sphere with the arrow keys and return it to
the center with Home or the reset button. The interaction follows the image,
not the page, so users can try it without changing surrounding content.

The component is MIT licensed under the marketplace-wide component license.

The Luva demo reuses its violet-dunes artwork on a neutral scene so refraction
stays the focal point. The violet reset action and subtle rim colors identify
the control and the refracted edge; system UI keeps the copied source
dependency-free.
