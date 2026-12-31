'use client'

import type { ControlRoomResponse } from '@marketplace/shared'
import { describeChange, isActive } from '../../features/control-room/release-state'
import { useMessages } from '../../i18n/client'
import { QUIET_BUTTON } from '../page-header'
import { StateIcon } from './state-icon'

/* Only speaks up when the newest code is not ready yet: being prepared, or failed. */
export function MainStatus({ main }: { main: NonNullable<ControlRoomResponse['main']> }) {
  const t = useMessages().controlRoom
  const failed = main.ci === 'failure' || main.build === 'failure'
  const preparing = isActive(main.ci) || isActive(main.build)
  if (!failed && !preparing) return null
  return (
    <div
      role="status"
      className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-border bg-card px-5 py-3 text-sm"
    >
      <StateIcon state={failed ? 'failure' : 'running'} />
      <p className="min-w-0 flex-1 text-foreground">
        {failed ? t.mainFailed : t.mainPreparing}{' '}
        <span className="text-muted-foreground">{describeChange(main.title).text}</span>
      </p>
      <a href={main.url} target="_blank" rel="noreferrer" className={QUIET_BUTTON}>
        {t.runLog}
      </a>
    </div>
  )
}
