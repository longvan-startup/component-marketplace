/**
 * The small drawing on each category card, built from plain boxes so it follows
 * the theme tokens. Decorative: the card's name already says what it is.
 */
import type { CatalogCategory } from '@marketplace/shared'

/* One square caught at five moments of a bounce. */
const FRAMES = [
  { id: 'f1', place: 'translate-y-6 -rotate-24', fill: 'bg-primary/15' },
  { id: 'f2', place: '-translate-y-2 -rotate-12', fill: 'bg-primary/25' },
  { id: 'f3', place: '-translate-y-6 rotate-0', fill: 'bg-primary/45' },
  { id: 'f4', place: '-translate-y-2 rotate-12', fill: 'bg-primary/70' },
  { id: 'f5', place: 'translate-y-6 rotate-24', fill: 'bg-primary shadow-md' },
]

function MotionArt() {
  return (
    <div className="flex items-center gap-2">
      {FRAMES.map((frame) => (
        <span key={frame.id} className={`block size-9 rounded-xl ${frame.place} ${frame.fill}`} />
      ))}
    </div>
  )
}

/* A tiny interface: avatar and text lines, a switch and a button. */
function ComponentArt() {
  return (
    <div className="flex w-44 flex-col gap-3 rounded-2xl border border-border bg-card p-3 shadow-md">
      <div className="flex items-center gap-2">
        <span className="block size-8 rounded-badge bg-primary/30" />
        <span className="flex flex-1 flex-col gap-1.5">
          <span className="block h-2 w-3/4 rounded-badge bg-foreground/70" />
          <span className="block h-2 w-1/2 rounded-badge bg-muted-foreground/40" />
        </span>
        <span className="flex h-5 w-9 justify-end rounded-badge bg-primary p-0.5">
          <span className="block size-4 rounded-badge bg-primary-foreground" />
        </span>
      </div>
      <div className="flex gap-2">
        <span className="flex h-7 flex-1 items-center justify-center rounded-badge bg-primary">
          <span className="block h-1.5 w-8 rounded-badge bg-primary-foreground" />
        </span>
        <span className="block h-7 flex-1 rounded-badge border border-border bg-muted" />
      </div>
    </div>
  )
}

const SLIDERS = [
  { id: 's1', fill: 'w-1/3', knob: 'left-1/3' },
  { id: 's2', fill: 'w-3/4', knob: 'left-3/4' },
  { id: 's3', fill: 'w-1/2', knob: 'left-1/2' },
]

/* A control panel: three sliders set to different values. */
function ToolArt() {
  return (
    <div className="flex w-44 flex-col gap-5 rounded-2xl border border-border bg-card px-5 py-5 shadow-md">
      {SLIDERS.map((slider) => (
        <span key={slider.id} className="relative block h-1.5 rounded-badge bg-muted-hover">
          <span className={`absolute inset-y-0 left-0 rounded-badge bg-primary ${slider.fill}`} />
          <span
            className={`absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-badge border-2 border-primary bg-card ${slider.knob}`}
          />
        </span>
      ))}
    </div>
  )
}

const ART: Record<CatalogCategory, () => React.ReactNode> = {
  animation: MotionArt,
  'react-component': ComponentArt,
  tool: ToolArt,
}

export function CategoryArt({ category }: { category: CatalogCategory }) {
  const Art = ART[category]
  return <Art />
}
