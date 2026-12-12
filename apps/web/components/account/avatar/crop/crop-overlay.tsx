import type { KeyboardEvent } from 'react'

const THIRDS = [
  'left-1/3 top-0 h-full w-px',
  'left-2/3 top-0 h-full w-px',
  'top-1/3 left-0 h-px w-full',
  'top-2/3 left-0 h-px w-full',
]

/* What lies over the photo in the cropper: the dimmed area outside the
   circle, the thirds grid (hidden until the photo moves), the circle's edge,
   and a transparent button over it all that takes keyboard focus, so arrow
   keys and +/- can move and zoom the photo. Pointer presses pass through the
   button to the stage underneath, which handles the gestures. */
export function CropOverlay({
  label,
  onKeyDown,
}: {
  label: string
  onKeyDown: (event: KeyboardEvent) => void
}) {
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 size-[232px] -translate-1/2 rounded-full shadow-[0_0_0_999px_color-mix(in_oklab,var(--color-background)_70%,transparent)]"
      />
      <span
        data-crop-grid=""
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 size-[232px] -translate-1/2 overflow-hidden rounded-full opacity-0"
      >
        {THIRDS.map((line) => (
          <span key={line} className={`absolute bg-primary-foreground/45 ${line}`} />
        ))}
      </span>
      <svg
        aria-hidden="true"
        viewBox="0 0 240 240"
        className="pointer-events-none absolute left-1/2 top-1/2 size-[240px] -translate-1/2 -rotate-90"
      >
        <circle
          data-crop-edge=""
          cx="120"
          cy="120"
          r="117"
          fill="none"
          pathLength={1}
          strokeDasharray="1"
          strokeWidth="2"
          className="stroke-primary-light"
        />
      </svg>
      <button
        type="button"
        aria-label={label}
        onKeyDown={onKeyDown}
        className="absolute inset-0 cursor-grab rounded-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring active:cursor-grabbing"
      />
    </>
  )
}
