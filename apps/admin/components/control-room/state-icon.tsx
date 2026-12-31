import type { PipelineState } from '@marketplace/shared'

const LINE = { stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' } as const
const RING = <circle cx="10" cy="10" r="7.5" {...LINE} />
const MARK = {
  stroke: 'var(--color-card)',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

/** Turns while running, a tick when done, a cross when it failed. */
const LOOK: Record<PipelineState, { color: string; shape: React.ReactNode }> = {
  running: {
    color: 'text-primary motion-safe:animate-spin',
    shape: (
      <>
        <circle cx="10" cy="10" r="7.5" {...LINE} opacity="0.2" />
        <path d="M10 2.5a7.5 7.5 0 0 1 7.5 7.5" {...LINE} />
      </>
    ),
  },
  queued: {
    color: 'text-muted-foreground',
    shape: <circle cx="10" cy="10" r="7.5" {...LINE} strokeDasharray="1.5 4.4" />,
  },
  waiting: {
    color: 'text-primary',
    shape: (
      <>
        {RING}
        <path d="M10 6v4.25l2.5 1.5" {...LINE} />
      </>
    ),
  },
  success: {
    color: 'text-accent',
    shape: (
      <>
        <circle cx="10" cy="10" r="8.5" fill="currentColor" />
        <path d="m6.5 10.25 2.4 2.4 4.6-5" {...MARK} />
      </>
    ),
  },
  failure: {
    color: 'text-danger',
    shape: (
      <>
        <circle cx="10" cy="10" r="8.5" fill="currentColor" />
        <path d="m7.25 7.25 5.5 5.5m0-5.5-5.5 5.5" {...MARK} />
      </>
    ),
  },
  cancelled: {
    color: 'text-muted-foreground',
    shape: (
      <>
        {RING}
        <path d="m5 15 10-10" {...LINE} />
      </>
    ),
  },
  none: { color: 'text-border', shape: RING },
}

/** The shape and colour of a state. The word always stands next to it. */
export function StateIcon({
  state,
  className = 'size-4',
}: {
  state: PipelineState
  className?: string
}) {
  const { color, shape } = LOOK[state]
  return (
    <svg
      key={state}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${color} ${className}`}
    >
      {shape}
    </svg>
  )
}
