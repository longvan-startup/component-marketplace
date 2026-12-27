'use client'

import { useGsapScope } from '@marketplace/web-kit/lib/gsap'
import { NavSessionFeedback, useNavSession } from '@marketplace/web-kit/session/nav-session'
import { Button, buttonClasses } from '@marketplace/web-kit/ui/button'
import Link from 'next/link'
import { useRef } from 'react'
import type { AdminBlock } from '../../features/admin/admin-source'
import { useMarketplaceUrl } from '../../features/config/marketplace-url'
import { useMessages } from '../../i18n/client'
import { IconLock } from '../admin-icons'

/* Shown when the admin console cannot open: unauthenticated, lacking admin
   role, or API unreachable. Solid hairline card with zero ambient loops. */
export function AdminGate({ block, onRetry }: { block: AdminBlock; onRetry: () => void }) {
  const m = useMessages().shell
  const marketplaceUrl = useMarketplaceUrl()
  const { signOut, pendingAction } = useNavSession()
  const rootRef = useRef<HTMLDivElement>(null)
  const copy = {
    signin: { title: m.signinTitle, body: m.signinBody, stripe: 'bg-primary' },
    denied: { title: m.deniedTitle, body: m.deniedBody, stripe: 'bg-danger' },
    unavailable: { title: m.unavailableTitle, body: m.unavailableBody, stripe: 'bg-danger' },
  }[block]

  useGsapScope(rootRef, ({ gsap, q }) => {
    gsap.fromTo(
      q('[data-gate-card]'),
      { y: 12, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.28, ease: 'power3.out', clearProps: 'transform' },
    )
    return undefined
  })

  return (
    <div
      ref={rootRef}
      className="flex min-h-dvh items-center justify-center bg-background p-4 text-foreground"
    >
      <div
        data-gate-card=""
        className="w-full max-w-md overflow-hidden rounded-lg border border-border bg-card shadow-sm"
      >
        <div aria-hidden="true" className={`h-0.5 w-full ${copy.stripe}`} />
        <div className="flex flex-col gap-5 p-7">
          <div className="flex items-center justify-between">
            <span className="inline-flex size-10 items-center justify-center rounded-md border border-border bg-muted text-foreground">
              <IconLock className="size-5" />
            </span>
            <span className="rounded-[4px] border border-border bg-muted px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
              {m.brandTag}
            </span>
          </div>
          <div className="flex flex-col gap-1.5">
            <h1 className="text-lg font-semibold tracking-tight text-foreground">{copy.title}</h1>
            <p className="text-sm text-muted-foreground">{copy.body}</p>
          </div>
          <NavSessionFeedback />
          <div className="flex flex-wrap gap-2.5 border-t border-border pt-5">
            {block === 'signin' ? (
              <Link href="/login" className={buttonClasses({ className: 'min-h-10 rounded-md!' })}>
                {m.signin}
              </Link>
            ) : null}
            {block === 'denied' ? (
              <Button
                onClick={() => void signOut()}
                loading={pendingAction === 'signOut'}
                className="min-h-10 rounded-md!"
              >
                {m.switchAccount}
              </Button>
            ) : null}
            {block === 'unavailable' ? (
              <Button onClick={onRetry} className="min-h-10 rounded-md!">
                {m.retry}
              </Button>
            ) : null}
            <a
              href={marketplaceUrl}
              className={buttonClasses({
                variant: 'secondary',
                className: 'min-h-10 rounded-md!',
              })}
            >
              {m.backToSite}
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
