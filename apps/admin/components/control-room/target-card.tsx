'use client'

import type { ControlRoomTarget, PipelineState } from '@marketplace/shared'
import { useLocale } from '@marketplace/web-kit/i18n/locale'
import { useMarketplaceUrl } from '../../features/config/marketplace-url'
import { shortSha, timeAgo } from '../../features/control-room/release-state'
import { useMessages } from '../../i18n/client'
import { QUIET_BUTTON } from '../page-header'
import { StudioSurface } from '../studio-surface'
import type { WaitingRun } from './approval-dialog'
import { PendingChanges, TEXT_LINK } from './pending-changes'
import { ReleaseSteps } from './release-steps'
import { StateIcon } from './state-icon'

/* One site, read top to bottom: is anything waiting, what to press, what is new. */
export function TargetCard({
  data,
  repositoryUrl,
  requested,
  previewHref,
  onRelease,
  onApprove,
  className = '',
}: {
  data: ControlRoomTarget
  repositoryUrl: string
  requested: boolean
  previewHref: string
  onRelease: () => void
  onApprove: (run: WaitingRun) => void
  className?: string
}) {
  const t = useMessages().controlRoom
  const locale = useLocale()
  const marketplaceUrl = useMarketplaceUrl()
  const { target, action, live, pending, run } = data
  const waiting = run?.state === 'waiting'
  const status: Record<ControlRoomTarget['action'], [PipelineState, string]> = {
    'up-to-date': ['success', t.upToDate],
    'no-build': ['none', t.noBuild],
    release: ['waiting', t.waitingCount(pending.total)],
    retry: ['failure', t.runFailed],
    'in-progress': waiting ? ['waiting', t.runWaiting] : ['running', t.runRunning],
  }
  const [dot, label] = status[action]

  return (
    <StudioSurface
      aria-labelledby={`release-${target}`}
      className={`flex flex-col p-5 ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id={`release-${target}`} className="text-sm font-semibold text-foreground">
            {t.targets[target]}
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">{t.targetNotes[target]}</p>
        </div>
        <a
          href={target === 'vercel-services' ? marketplaceUrl : '/'}
          target="_blank"
          rel="noreferrer"
          className={QUIET_BUTTON}
        >
          {t.open}
        </a>
      </div>
      <p
        role="status"
        className="mt-4 flex items-center gap-2.5 text-xl font-medium text-foreground"
      >
        <StateIcon state={dot} className="size-5" />
        {label}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">
        {live ? (
          <a
            href={`${repositoryUrl}/commit/${live.sha}`}
            target="_blank"
            rel="noreferrer"
            className={TEXT_LINK}
          >
            {t.liveLine(shortSha(live.sha), timeAgo(live.releasedAt, locale, t.justNow))}
          </a>
        ) : (
          t.neverReleased
        )}
      </p>
      {action === 'no-build' ? (
        <p className="mt-4 text-sm text-muted-foreground">{t.noBuildBody}</p>
      ) : null}
      {action === 'no-build' || action === 'up-to-date' ? null : (
        <ReleaseSteps
          data={data}
          requested={requested}
          previewHref={previewHref}
          onRelease={onRelease}
          onApprove={() => {
            if (!run) return
            onApprove({
              id: run.id,
              url: run.url,
              name: `Release ${t.targets[target]}`,
              detail:
                pending.total > 0
                  ? t.confirmBody(pending.total, shortSha(run.sha))
                  : t.confirmFirst(shortSha(run.sha)),
              database: false,
            })
          }}
        />
      )}
      <PendingChanges pending={pending} repositoryUrl={repositoryUrl} />
    </StudioSurface>
  )
}
