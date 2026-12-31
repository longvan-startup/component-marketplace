'use client'

import type { ControlRoomRun, ControlRoomTarget } from '@marketplace/shared'
import { runProgress } from '../../../features/control-room/release-state'
import { useMessages } from '../../../i18n/client'
import { IconCheck } from '../../admin-icons'
import { INK_BUTTON, QUIET_BUTTON } from '../../page-header'
import { StateIcon } from '../state-icon'

type StepState = 'done' | 'now' | 'later' | 'running'

/* Before a release: one button for the newest version, and a look at it first. */
export function ReleaseActions({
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
  const failed = action === 'retry' && run
  const notes = [
    pending.migrations.length > 0 ? t.migrationNote : null,
    candidate?.canPreview ? t.previewNote : t.previewMissing,
  ]
  return (
    <div className="mt-5 flex flex-col gap-3">
      {failed ? (
        <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-danger">
          {t.retryNote(runProgress(run).current)}
          <a href={run.url} target="_blank" rel="noreferrer" className={QUIET_BUTTON}>
            {t.runLog}
          </a>
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onRelease}
          disabled={requested}
          className={`${INK_BUTTON} disabled:opacity-60`}
        >
          {requested ? t.requested : failed ? t.retry : t.releaseNewest}
        </button>
        {candidate?.canPreview ? (
          <a
            href={previewHref}
            target="_blank"
            rel="noreferrer"
            className={`${QUIET_BUTTON} min-h-10!`}
          >
            {t.preview}
          </a>
        ) : null}
      </div>
      <p className="text-xs text-muted-foreground">{notes.filter(Boolean).join(' ')}</p>
    </div>
  )
}

/* After it: the two steps left. The one to act on has the dark button. */
export function ReleaseSteps({ run, onApprove }: { run: ControlRoomRun; onApprove: () => void }) {
  const t = useMessages().controlRoom
  const waiting = run.state === 'waiting'
  const { done, total } = waiting ? { done: 0, total: 0 } : runProgress(run)
  return (
    <ol className="mt-5 divide-y divide-border/70 border-y border-border/70">
      <Step
        number={1}
        state={waiting ? 'now' : 'done'}
        title={t.approve}
        note={waiting ? t.approveNote : t.approved}
      >
        {waiting ? (
          <button type="button" onClick={onApprove} className={INK_BUTTON}>
            {t.approveOpen}
          </button>
        ) : null}
      </Step>
      <Step
        number={2}
        state={waiting ? 'later' : 'running'}
        title={t.goLive}
        note={total > 0 ? t.runStep(done, total) : t.goLiveNote}
        bar={total > 0 ? done / total : undefined}
      >
        {waiting ? null : (
          <a href={run.url} target="_blank" rel="noreferrer" className={QUIET_BUTTON}>
            {t.runLog}
          </a>
        )}
      </Step>
    </ol>
  )
}

const MARK: Record<'done' | 'now' | 'later', string> = {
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
  const active = state === 'now' || state === 'running'
  return (
    <li
      aria-current={active ? 'step' : undefined}
      className="flex min-h-16 flex-wrap items-center gap-x-3 gap-y-2 py-3"
    >
      {state === 'running' ? (
        <StateIcon state="running" className="size-6" />
      ) : (
        <span
          className={`flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-medium tabular-nums ${MARK[state]}`}
        >
          {state === 'done' ? <IconCheck className="size-3.5" /> : number}
        </span>
      )}
      <div className="min-w-40 flex-1">
        <p className={`text-sm text-foreground ${active ? 'font-semibold' : ''}`}>{title}</p>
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
