'use client'

import type { ControlRoomTarget } from '@marketplace/shared'
import { runProgress } from '../../features/control-room/release-state'
import { useMessages } from '../../i18n/client'
import { IconCheck } from '../admin-icons'
import { INK_BUTTON, QUIET_BUTTON } from '../page-header'

type StepState = 'done' | 'now' | 'later'

/* The way to production in order. Only the step to act on now has the dark button. */
export function ReleaseSteps({
  data,
  requested,
  previewHref,
  onRelease,
}: {
  data: ControlRoomTarget
  requested: boolean
  previewHref: string
  onRelease: () => void
}) {
  const t = useMessages().controlRoom
  const { action, candidate, run, pending } = data
  const running = action === 'in-progress'
  const waiting = running && run?.state === 'waiting'
  const at = running ? (waiting ? 3 : 4) : 2
  const stateOf = (step: number): StepState =>
    step === at ? 'now' : step < at && running ? 'done' : 'later'
  const progress = run && running && !waiting ? runProgress(run) : null
  const link = (href: string, label: string, look = QUIET_BUTTON) => (
    <a href={href} target="_blank" rel="noreferrer" className={look}>
      {label}
    </a>
  )

  let releaseNote = pending.migrations.length > 0 ? t.migrationNote : t.releaseNote
  if (action === 'retry') releaseNote = t.retryNote(run ? runProgress(run).current : null)

  return (
    <ol className="mt-5 divide-y divide-border/70 border-y border-border/70">
      <Step
        number={1}
        state={running ? 'done' : 'later'}
        title={t.preview}
        note={candidate?.canPreview || running ? t.previewNote : t.previewMissing}
      >
        {!running && candidate?.canPreview ? link(previewHref, t.previewOpen) : null}
      </Step>
      <Step number={2} state={stateOf(2)} title={t.release} note={releaseNote}>
        {running ? null : (
          <>
            {action === 'retry' && run ? link(run.url, t.runLog) : null}
            <button
              type="button"
              onClick={onRelease}
              disabled={requested}
              className={`${INK_BUTTON} disabled:opacity-60`}
            >
              {requested ? t.requested : action === 'retry' ? t.retry : t.release}
            </button>
          </>
        )}
      </Step>
      <Step number={3} state={stateOf(3)} title={t.approve} note={t.approveNote}>
        {waiting && run ? link(run.url, t.approveOpen, INK_BUTTON) : null}
      </Step>
      <Step
        number={4}
        state={stateOf(4)}
        title={t.goLive}
        note={
          progress && progress.total > 0 ? t.runStep(progress.done, progress.total) : t.goLiveNote
        }
        bar={progress && progress.total > 0 ? progress.done / progress.total : undefined}
      >
        {progress && run ? link(run.url, t.runLog) : null}
      </Step>
    </ol>
  )
}

const MARK: Record<StepState, string> = {
  done: 'border-accent bg-accent text-accent-foreground',
  now: 'border-foreground bg-foreground text-background',
  later: 'border-border text-muted-foreground',
}

function Step({
  number,
  state,
  title,
  note,
  bar,
  children,
}: {
  number: number
  state: StepState
  title: string
  note: string
  bar?: number
  children?: React.ReactNode
}) {
  return (
    <li
      aria-current={state === 'now' ? 'step' : undefined}
      className="flex min-h-16 flex-wrap items-center gap-x-3 gap-y-2 py-3"
    >
      <span
        className={`flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-medium tabular-nums ${MARK[state]}`}
      >
        {state === 'done' ? <IconCheck className="size-3.5" /> : number}
      </span>
      <div className="min-w-40 flex-1">
        <p className={`text-sm text-foreground ${state === 'now' ? 'font-semibold' : ''}`}>
          {title}
        </p>
        <p className="text-xs text-muted-foreground">{note}</p>
      </div>
      <div className="flex items-center gap-2">{children}</div>
      {bar === undefined ? null : (
        <div aria-hidden="true" className="h-1 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full origin-left bg-primary transition-transform duration-500"
            style={{ transform: `scaleX(${bar})` }}
          />
        </div>
      )}
    </li>
  )
}
