'use client'

import type { ReleaseTarget } from '@marketplace/shared'
import { useLocale } from '@marketplace/web-kit/i18n/locale'
import { useGsapScope } from '@marketplace/web-kit/lib/gsap'
import type { ApiMode } from '@marketplace/web-kit/session/auth-source'
import { Skeleton } from '@marketplace/web-kit/ui/skeleton'
import { useRef, useState } from 'react'
import type { ControlRoomProblem } from '../../features/control-room/control-room-source'
import { timeAgo } from '../../features/control-room/release-state'
import { useControlRoom } from '../../features/control-room/use-control-room'
import { useMessages } from '../../i18n/client'
import { useAdminData } from '../admin-data'
import { PageHeader, QUIET_BUTTON } from '../page-header'
import { StudioSurface } from '../studio-surface'
import { MainStatus } from './main-status'
import { ReleaseDialog } from './release-dialog'
import { TargetCard } from './target-card'

/* What is live, what waits and the button that ships it, one card per target. */
export function ControlRoomView({ apiMode }: { apiMode: ApiMode }) {
  const t = useMessages().controlRoom
  const locale = useLocale()
  const { announce } = useAdminData()
  const room = useControlRoom(apiMode)
  const { data, problem } = room
  const [confirming, setConfirming] = useState<ReleaseTarget | null>(null)
  const repository = data?.repositoryUrl.replace('https://github.com/', '')
  let intro = t.intro
  if (apiMode === 'mock') intro = t.sampleData
  else if (repository && !problem) intro = t.connected(repository)
  const chosen = data?.targets.find((entry) => entry.target === confirming)

  return (
    <div className="flex flex-col gap-3">
      <PageHeader title={t.title} intro={intro}>
        <div className="flex flex-wrap items-center gap-3">
          {data ? (
            <span className="text-xs text-muted-foreground">
              {t.checked(timeAgo(data.checkedAt, locale, t.justNow))}
            </span>
          ) : null}
          {data ? (
            <a
              href={`${data.repositoryUrl}/actions`}
              target="_blank"
              rel="noreferrer"
              className={QUIET_BUTTON}
            >
              {t.openGitHub}
            </a>
          ) : null}
          <button
            type="button"
            onClick={() => void room.refresh()}
            disabled={room.refreshing}
            className={`${QUIET_BUTTON} disabled:opacity-60`}
          >
            {room.refreshing ? t.refreshing : t.refresh}
          </button>
        </div>
      </PageHeader>

      {data ? (
        <Reveal>
          {problem ? (
            <p role="alert" className="text-sm text-danger">
              {t.stale}
            </p>
          ) : null}
          {data.main ? <MainStatus main={data.main} /> : null}
          <div className="grid items-start gap-3 lg:grid-cols-2">
            {data.targets.map((target) => (
              <TargetCard
                key={target.target}
                data={target}
                repositoryUrl={data.repositoryUrl}
                requested={room.requested === target.target}
                previewHref={room.previewHref(target.target)}
                onRelease={() => setConfirming(target.target)}
              />
            ))}
          </div>
        </Reveal>
      ) : problem ? (
        <Blocked problem={problem} onRetry={() => void room.refresh()} />
      ) : (
        <div aria-busy="true" className="grid gap-3 lg:grid-cols-2">
          <Skeleton className="h-96 rounded-2xl" />
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      )}

      {chosen ? (
        <ReleaseDialog
          data={chosen}
          onClose={() => setConfirming(null)}
          onConfirm={async () => {
            if (!chosen.candidate) return 'changed'
            const refused = await room.start({
              target: chosen.target,
              sha: chosen.candidate.sha,
              ...(chosen.retryRunId ? { retryRunId: chosen.retryRunId } : {}),
            })
            if (!refused) announce(t.sent)
            return refused
          }}
        />
      ) : null}
    </div>
  )
}

function Reveal({ children }: { children: React.ReactNode }) {
  const scopeRef = useRef<HTMLDivElement>(null)
  useGsapScope(scopeRef, ({ gsap, qa }) => {
    gsap.from(qa('[data-reveal]'), {
      y: 10,
      opacity: 0,
      duration: 0.34,
      stagger: 0.05,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    })
    return undefined
  })
  return (
    <div ref={scopeRef} className="flex flex-col gap-3">
      {children}
    </div>
  )
}

function Blocked({ problem, onRetry }: { problem: ControlRoomProblem; onRetry: () => void }) {
  const t = useMessages().controlRoom
  const setup = problem === 'not-configured'
  return (
    <StudioSurface className="flex flex-col gap-4 p-5 sm:p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-base font-semibold text-foreground">
          {setup ? t.setupTitle : t.problems[problem]}
        </h2>
        {setup ? <p className="text-sm text-muted-foreground">{t.setupBody}</p> : null}
      </div>
      {setup ? (
        <ol className="flex max-w-2xl list-decimal flex-col gap-2 pl-5 text-sm text-foreground marker:text-muted-foreground">
          {t.setupSteps.map((step) => (
            <li key={step} className="break-words pl-1">
              {step}
            </li>
          ))}
        </ol>
      ) : null}
      <button type="button" onClick={onRetry} className={QUIET_BUTTON}>
        {t.tryAgain}
      </button>
    </StudioSurface>
  )
}
