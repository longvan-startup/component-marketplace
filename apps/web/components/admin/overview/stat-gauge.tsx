const TICKS = 48
const ANGLES = Array.from({ length: TICKS }, (_, index) => index * (360 / TICKS))

/** Anything above zero lights a tick, and only a true 100% closes the dial. */
function litTicks(percent: number) {
  if (percent <= 0) return 0
  if (percent >= 100) return TICKS
  return Math.min(TICKS - 1, Math.max(1, Math.round((percent * TICKS) / 100)))
}

/** A dial of tick marks filled clockwise from twelve o'clock; lit ticks are
 * longer. `tone` is a text colour class that the lit ticks follow. */
export function StatGauge({ percent, tone }: { percent: number; tone: string }) {
  return (
    <span className={`relative inline-flex size-30 shrink-0 items-center justify-center ${tone}`}>
      <svg
        viewBox="0 0 120 120"
        aria-hidden="true"
        strokeWidth="3"
        strokeLinecap="round"
        className="absolute inset-0 size-full"
      >
        {ANGLES.map((angle) => (
          <line
            key={angle}
            x1="60"
            y1="10"
            x2="60"
            y2="20"
            className="stroke-border"
            transform={`rotate(${angle} 60 60)`}
          />
        ))}
        {ANGLES.slice(0, litTicks(percent)).map((angle) => (
          <line
            key={angle}
            data-tick
            x1="60"
            y1="5"
            x2="60"
            y2="20"
            stroke="currentColor"
            transform={`rotate(${angle} 60 60)`}
          />
        ))}
      </svg>
      <span className="relative text-3xl font-light tracking-tight tabular-nums text-foreground">
        {percent}%
      </span>
    </span>
  )
}
