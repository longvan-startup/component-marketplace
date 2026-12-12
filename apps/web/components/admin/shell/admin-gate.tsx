'use client'

import Link from 'next/link'
import { useRef } from 'react'
import type { AdminBlock } from '../../../features/admin/admin-source'
import { useMessages } from '../../../i18n/client'
import { useGsapScope } from '../../../lib/gsap'
import { Button, buttonClasses } from '../../ui/button'
import { IconLock } from '../admin-icons'

/* Shown instead of the admin when it cannot open: not signed in, not an
   admin, or the API is down. A glass card rises over the backdrop, its lock
   ringed by a slowly turning halo. */
export function AdminGate({ block, onRetry }: { block: AdminBlock; onRetry: () => void }) {
  const m = useMessages().admin.shell
  const rootRef = useRef<HTMLDivElement>(null)
  const copy = {
    signin: { title: m.signinTitle, body: m.signinBody },
    denied: { title: m.deniedTitle, body: m.deniedBody },
    unavailable: { title: m.unavailableTitle, body: m.unavailableBody },
  }[block]

  useGsapScope(rootRef, ({ gsap, q }) => {
    gsap.fromTo(
      q('[data-gate-card]'),
      { y: 30, opacity: 0, filter: 'blur(10px)' },
      {
        y: 0,
        opacity: 1,
        filter: 'blur(0px)',
        duration: 0.8,
        ease: 'expo.out',
        clearProps: 'filter',
      },
    )
    gsap.to(q('[data-gate-halo]'), { rotation: 360, duration: 8, ease: 'none', repeat: -1 })
    return undefined
  })

  return (
    <div ref={rootRef} className="flex min-h-dvh items-center justify-center p-4">
      <div
        data-gate-card=""
        className="flex w-full max-w-md flex-col items-center gap-5 rounded-[28px] border border-border/60 bg-card/60 p-8 text-center shadow-[0_30px_80px_-30px_var(--color-primary)] backdrop-blur-2xl motion-safe:opacity-0"
      >
        <span className="relative flex size-16 items-center justify-center">
          <span
            data-gate-halo=""
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,var(--color-primary),transparent_40%,var(--color-violet-300),transparent_75%,var(--color-primary))] opacity-80"
          />
          <span aria-hidden="true" className="absolute inset-[3px] rounded-full bg-card" />
          <IconLock className="relative size-7 text-primary" />
        </span>
        <div className="flex flex-col gap-2">
          <h1 className="text-xl font-semibold text-foreground">{copy.title}</h1>
          <p className="text-sm text-muted-foreground">{copy.body}</p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          {block === 'signin' ? (
            <Link href="/login" className={buttonClasses({ className: 'min-h-11' })}>
              {m.signin}
            </Link>
          ) : null}
          {block === 'unavailable' ? (
            <Button onClick={onRetry} className="min-h-11">
              {m.retry}
            </Button>
          ) : null}
          <Link href="/" className={buttonClasses({ variant: 'secondary', className: 'min-h-11' })}>
            {m.backToSite}
          </Link>
        </div>
      </div>
    </div>
  )
}
