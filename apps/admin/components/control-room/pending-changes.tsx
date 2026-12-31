'use client'

import type { ControlRoomTarget } from '@marketplace/shared'
import { useLocale } from '@marketplace/web-kit/i18n/locale'
import { useState } from 'react'
import { describeChange, timeAgo } from '../../features/control-room/release-state'
import { useMessages } from '../../i18n/client'

const SHOWN = 4
export const TEXT_LINK =
  'rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring'

/* What the next version brings, in plain words: kind of change, then what it is. */
export function PendingChanges({
  pending,
  repositoryUrl,
}: {
  pending: ControlRoomTarget['pending']
  repositoryUrl: string
}) {
  const t = useMessages().controlRoom
  const locale = useLocale()
  const [open, setOpen] = useState(false)
  const { commits, total } = pending
  if (total === 0) return null
  const shown = open ? commits : commits.slice(0, SHOWN)

  return (
    <div className="mt-5">
      <h3 className="text-sm font-semibold text-foreground">{t.whatsNew(total)}</h3>
      <ul className="mt-2 flex flex-col gap-2.5">
        {shown.map((commit) => {
          const { kind, text } = describeChange(commit.title)
          return (
            <li key={commit.sha} className="grid grid-cols-[72px_minmax(0,1fr)] gap-x-3 text-sm">
              <span className="text-muted-foreground">{t.kinds[kind]}</span>
              <span className="min-w-0">
                <a
                  href={`${repositoryUrl}/commit/${commit.sha}`}
                  target="_blank"
                  rel="noreferrer"
                  className={`line-clamp-2 text-foreground ${TEXT_LINK}`}
                >
                  {text}
                </a>
                <span className="text-xs text-muted-foreground">
                  {[
                    commit.author,
                    commit.committedAt && timeAgo(commit.committedAt, locale, t.justNow),
                  ]
                    .filter(Boolean)
                    .join(', ')}
                </span>
              </span>
            </li>
          )
        })}
      </ul>
      {commits.length > SHOWN ? (
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="mt-3 rounded-sm text-xs text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring"
        >
          {open ? t.showLess : t.more(total - shown.length)}
        </button>
      ) : null}
    </div>
  )
}
