'use client'

import type { ControlRoomAction } from '@marketplace/shared'
import { useLocale } from '@marketplace/web-kit/i18n/locale'
import type { ControlRoomSource } from '../../../features/control-room/control-room-source'
import { describeChange, timeAgo } from '../../../features/control-room/release-state'
import { useMessages } from '../../../i18n/client'
import { IconChevron } from '../../admin-icons'
import { INK_BUTTON } from '../../page-header'
import type { WaitingRun } from '../approval-dialog'
import { StateIcon } from '../state-icon'
import { ActionJobs } from './action-jobs'

/* One run: what it is, how it goes, what it was for. Opens to its steps. */
export function ActionRow({
  action,
  source,
  version,
  open,
  onToggle,
  onApprove,
  onRerun,
}: {
  action: ControlRoomAction
  source: ControlRoomSource
  version: string
  open: boolean
  onToggle: () => void
  onApprove: (run: WaitingRun) => void
  onRerun: () => Promise<'refused' | 'failed' | null>
}) {
  const messages = useMessages()
  const t = messages.controlRoomActions
  const locale = useLocale()
  const { id, kind, state, release, branch, author } = action
  const name = release ? t.releaseOf(messages.controlRoom.targets[release.target]) : t.kinds[kind]
  const urgent = state === 'failure' || state === 'waiting'
  // `main` goes without saying: it is where a version comes from.
  const from = [
    branch === 'main' ? null : branch,
    author,
    timeAgo(action.startedAt, locale, messages.controlRoom.justNow),
  ]

  return (
    <li>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 py-1.5">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`action-${id}`}
          onClick={onToggle}
          className="-mx-2 flex min-w-0 flex-1 basis-64 items-center gap-3 rounded-xl px-2 py-2 text-left outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
        >
          <StateIcon state={state} />
          <span className="min-w-0 flex-1 @2xl:grid @2xl:grid-cols-[minmax(0,13rem)_minmax(0,1fr)] @2xl:gap-x-4">
            <span className="block">
              <span className="block text-sm font-medium text-foreground">{name}</span>
              <span
                className={`block text-xs ${urgent ? 'font-medium text-foreground' : 'text-muted-foreground'}`}
              >
                {t.states[state]}
              </span>
            </span>
            <span className="block min-w-0">
              <span className="block truncate text-sm text-foreground">
                {describeChange(action.title).text}
              </span>
              <span className="block truncate text-xs text-muted-foreground">
                {from.filter(Boolean).join(', ')}
              </span>
            </span>
          </span>
          <IconChevron
            className={`size-4 shrink-0 text-muted-foreground transition-transform duration-200 ${open ? 'rotate-90' : ''}`}
          />
        </button>
        {state === 'waiting' ? (
          <button
            type="button"
            onClick={() =>
              onApprove({
                id,
                url: action.url,
                name,
                detail: describeChange(action.title).text,
                database: kind === 'database',
              })
            }
            className={INK_BUTTON}
          >
            {t.approve}
          </button>
        ) : null}
      </div>
      {open ? (
        <ActionJobs
          id={`action-${id}`}
          action={action}
          source={source}
          version={version}
          onRerun={onRerun}
        />
      ) : null}
    </li>
  )
}
