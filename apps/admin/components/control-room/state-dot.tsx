import type { PipelineState } from '@marketplace/shared'

const COLOR: Record<PipelineState, string> = {
  none: 'bg-border',
  queued: 'bg-muted-foreground',
  waiting: 'bg-primary',
  running: 'bg-primary motion-safe:animate-pulse',
  success: 'bg-accent',
  failure: 'bg-danger',
  cancelled: 'bg-muted-foreground',
}

/** The colour of a state. The word always stands next to it. */
export function StateDot({ state }: { state: PipelineState }) {
  return <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${COLOR[state]}`} />
}
