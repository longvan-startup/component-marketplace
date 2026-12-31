'use client'

import type { ReleaseTarget } from '@marketplace/shared'
import { useLocale } from '@marketplace/web-kit/i18n/locale'
import { useGsapScope } from '@marketplace/web-kit/lib/gsap'
import type { ApiMode } from '@marketplace/web-kit/session/auth-source'
import { Skeleton } from '@marketplace/web-kit/ui/skeleton'
import { useRef, useState } from 'react'
import { timeAgo } from '../../features/control-room/release-state'
import { useControlRoom } from '../../features/control-room/use-control-room'
import { useMessages } from '../../i18n/client'
import { useAdminData } from '../admin-data'
import { PageHeader, QUIET_BUTTON } from '../page-header'
import { ActionsPanel } from './actions/actions-panel'
import { ApprovalDialog, type WaitingRun } from './approval-dialog'
import { Blocked } from './blocked'
import { MainStatus } from './main-status'
import { ReleaseDialog } from './release/release-dialog'
import { TargetCard } from './target-card'

/* What is live, what waits and the button that ships it, one card per target. */
export function ControlRoomView({ apiMode }: { apiMode: ApiMode }) {
  const t = useMessages().controlRoom
  const { sent } = useMessages().controlRoomActions.approval
  const locale = useLocale()
  const { announce } = useAdminData()
  const room = useControlRoom(apiMode)
  const { data, problem } = room
  const [approving, setApproving] = useState<WaitingRun | null>(null)
  const [confirming, setConfirming] = useState<ReleaseTarget | null>(null)
  const repository = data?.repositoryUrl.replace('https://github.com/', '')
  let intro = t.intro
  if (apiMode === 'mock') intro = t.sampleData
  else if (data && repository && !problem) intro = t.connected(data.viewer.login, repository)
  // With one card to act on, the quiet card and GitHub Actions share the other column.
  const busy = data?.targets.filter(
    ({ action }) => action !== 'up-to-date' && action !== 'no-build',
  )
  const split = busy?.length === 1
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
            <button type="button" onClick={() => void room.disconnect()} className={QUIET_BUTTON}>
              {t.disconnect}
            </button>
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
          <div
            className={`grid items-start gap-3 lg:grid-cols-2 ${split ? 'lg:grid-rows-[auto_1fr]' : ''}`}
          >
            {data.targets.map((target) => (
              <TargetCard
                key={target.target}
                data={target}
                repositoryUrl={data.repositoryUrl}
                requested={room.requested === target.target}
                previewHref={room.source.previewHref(target.target)}
                onRelease={() => setConfirming(target.target)}
                onApprove={setApproving}
                className={
                  split
                    ? busy?.includes(target)
                      ? 'lg:col-start-1 lg:row-span-2 lg:row-start-1'
                      : 'lg:col-start-2 lg:row-start-1'
                    : ''
                }
              />
            ))}
            <ActionsPanel
              source={room.source}
              version={data.checkedAt}
              repositoryUrl={data.repositoryUrl}
              limit={split ? 4 : 6}
              onApprove={setApproving}
              className={split ? 'lg:col-start-2 lg:row-start-2' : 'lg:col-span-2'}
            />
          </div>
        </Reveal>
      ) : problem ? (
        <Blocked
          problem={problem}
          connectHref={room.source.connectHref}
          onRetry={() => void room.refresh()}
        />
      ) : (
        <div aria-busy="true" className="grid gap-3 lg:grid-cols-2">
          <Skeleton className="h-96 rounded-2xl" />
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      )}

      {approving ? (
        <ApprovalDialog
          run={approving}
          source={room.source}
          onClose={() => setApproving(null)}
          onApprove={async () => {
            const refused = await room.approve(approving.id)
            if (!refused) announce(sent)
            return refused
          }}
        />
      ) : null}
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
