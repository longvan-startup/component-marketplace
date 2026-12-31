'use client'

import { Skeleton } from '@marketplace/web-kit/ui/skeleton'
import { useState } from 'react'
import type { ControlRoomSource } from '../../../features/control-room/control-room-source'
import { useActions } from '../../../features/control-room/use-actions'
import { useMessages } from '../../../i18n/client'
import { useAdminData } from '../../admin-data'
import { QUIET_BUTTON } from '../../page-header'
import { StudioSurface } from '../../studio-surface'
import type { WaitingRun } from '../approval-dialog'
import { ActionRow } from './action-row'

/* What GitHub runs right now. What waits for a person is always on top. */
export function ActionsPanel({
  source,
  version,
  repositoryUrl,
  limit,
  onApprove,
  className = '',
}: {
  source: ControlRoomSource
  version: string
  repositoryUrl: string
  /** Rows shown before "show more". */
  limit: number
  onApprove: (run: WaitingRun) => void
  className?: string
}) {
  const t = useMessages().controlRoomActions
  const { announce } = useAdminData()
  const { data, failed, refresh, rerun } = useActions(source, version)
  const [openId, setOpenId] = useState<number | null>(null)
  const [all, setAll] = useState(false)
  const actions = data?.actions ?? []
  const shown = all ? actions : actions.slice(0, limit)

  return (
    <StudioSurface aria-labelledby="github-actions" className={`@container p-5 ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="github-actions" className="text-xl font-medium text-foreground">
            {t.title}
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">{t.intro}</p>
        </div>
        <a
          href={`${repositoryUrl}/actions`}
          target="_blank"
          rel="noreferrer"
          className={QUIET_BUTTON}
        >
          {t.openAll}
        </a>
      </div>

      {failed ? (
        <div role="alert" className="mt-4 flex flex-wrap items-center gap-3 text-sm text-danger">
          {t.failed}
          <button type="button" onClick={() => void refresh()} className={QUIET_BUTTON}>
            {t.tryAgain}
          </button>
        </div>
      ) : null}
      {data === null && !failed ? <Skeleton className="mt-4 h-64 rounded-xl" /> : null}
      {data && actions.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">{t.empty}</p>
      ) : null}
      {data && actions.length > 0 ? (
        <ul className="mt-4 divide-y divide-border/70 border-t border-border/70">
          {shown.map((action) => (
            <ActionRow
              key={action.id}
              action={action}
              source={source}
              version={data.checkedAt}
              open={openId === action.id}
              onToggle={() => setOpenId(openId === action.id ? null : action.id)}
              onApprove={onApprove}
              onRerun={async () => {
                const problem = await rerun(action.id)
                if (!problem) announce(t.rerunSent)
                return problem
              }}
            />
          ))}
        </ul>
      ) : null}
      {actions.length > limit ? (
        <button type="button" onClick={() => setAll(!all)} className={`${QUIET_BUTTON} mt-3`}>
          {all ? t.showLess : t.more(actions.length - limit)}
        </button>
      ) : null}
    </StudioSurface>
  )
}
