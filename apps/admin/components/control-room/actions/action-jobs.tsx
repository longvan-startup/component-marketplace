'use client'

import type { ControlRoomAction, ControlRoomJobs, PipelineState } from '@marketplace/shared'
import { useState } from 'react'
import type { ControlRoomSource } from '../../../features/control-room/control-room-source'
import { useJobs } from '../../../features/control-room/use-actions'
import { useMessages } from '../../../i18n/client'
import { IconCheck } from '../../admin-icons'
import { QUIET_BUTTON } from '../../page-header'
import { StateDot } from '../state-dot'

/** Housekeeping GitHub adds around every job. */
const HOUSEKEEPING = /^(Set up job|Complete job|Post |Initialize containers|Stop containers)/

const TEXT: Partial<Record<PipelineState, string>> = {
  failure: 'font-medium text-danger',
  running: 'font-medium text-foreground',
  success: 'text-foreground',
}

/* The steps of one run, the log on GitHub, and running the failed part again. */
export function ActionJobs({
  id,
  action,
  source,
  version,
  onRerun,
}: {
  id: string
  action: ControlRoomAction
  source: ControlRoomSource
  version: string
  onRerun: () => Promise<'refused' | 'failed' | null>
}) {
  const t = useMessages().controlRoomActions
  const { jobs, failed } = useJobs(source, action.id, version)
  const [sending, setSending] = useState(false)
  const [problem, setProblem] = useState<'refused' | 'failed' | null>(null)

  return (
    <div id={id} className="flex flex-col gap-4 pb-4 pl-5">
      {failed ? <p className="text-sm text-danger">{t.jobsFailed}</p> : null}
      {!jobs && !failed ? <p className="text-sm text-muted-foreground">{t.loading}</p> : null}
      {jobs?.map((job) => (
        <Job key={job.url ?? job.name} job={job} />
      ))}
      {problem ? (
        <p role="alert" className="text-sm text-danger">
          {problem === 'refused' ? t.rerunRefused : t.rerunFailed}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <a href={action.url} target="_blank" rel="noreferrer" className={QUIET_BUTTON}>
          {t.log}
        </a>
        {action.canRerun ? (
          <button
            type="button"
            disabled={sending}
            onClick={async () => {
              setSending(true)
              setProblem(await onRerun())
              setSending(false)
            }}
            className={`${QUIET_BUTTON} disabled:opacity-60`}
          >
            {sending ? t.rerunning : t.rerun}
          </button>
        ) : null}
      </div>
    </div>
  )
}

function Job({ job }: { job: ControlRoomJobs[number] }) {
  const t = useMessages().controlRoomActions
  const steps = job.steps.filter(({ name }) => !HOUSEKEEPING.test(name))
  return (
    <div>
      <h3 className="flex flex-wrap items-baseline gap-x-2 text-sm font-medium text-foreground">
        {job.name}
        <span className="text-xs font-normal text-muted-foreground">{t.states[job.state]}</span>
      </h3>
      {steps.length === 0 ? (
        <p className="mt-1 text-xs text-muted-foreground">{t.noSteps}</p>
      ) : (
        <ol className="mt-2 grid gap-x-6 gap-y-1.5 text-xs sm:grid-cols-2 xl:grid-cols-3">
          {steps.map(({ name, state }, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: a job may repeat a step name, and steps never move.
            <li key={`${index}-${name}`} className="flex min-w-0 items-center gap-2">
              <span className="flex size-3.5 shrink-0 items-center justify-center">
                {state === 'success' ? (
                  <IconCheck className="size-3.5 text-accent" />
                ) : (
                  <StateDot state={state} />
                )}
              </span>
              <span className={`min-w-0 break-words ${TEXT[state] ?? 'text-muted-foreground'}`}>
                {name}
                <span className="sr-only">, {t.states[state]}</span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
