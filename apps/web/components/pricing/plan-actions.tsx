'use client'

import { useLocale } from '@marketplace/web-kit/i18n/locale'
import { buttonClasses } from '@marketplace/web-kit/ui/button'
/**
 * The buttons at the bottom of the two plan cards. They read the signed-in
 * user's plan from the membership provider, so the same card asks a guest to
 * sign up, a Free user to upgrade, and a Pro user nothing. The upgrade is a
 * simulation, and if the API has it switched off the Pro card keeps the old
 * "payments not open" line.
 */
import Link from 'next/link'
import { formatPlanDay } from '../../features/membership/membership-format'
import type { MembershipActionError } from '../../features/membership/membership-source'
import { proState } from '../../features/membership/membership-source'
import { useMessages } from '../../i18n/client'
import { useMembership } from '../membership/membership-provider'

const FREE_BOX =
  'flex h-12 items-center justify-center rounded-full border border-border bg-muted/40 text-sm font-medium text-foreground'
const PRO_BOX =
  'flex h-12 items-center justify-center rounded-full border border-dashed border-white/40 bg-white/[0.04] px-4 text-center text-sm font-medium text-white'
const PRO_BUTTON =
  'inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-full bg-white px-6 text-sm font-semibold text-zinc-950 shadow-[0_8px_24px_rgba(0,0,0,0.28)] transition-[background-color,transform] duration-150 hover:bg-violet-100 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:cursor-wait disabled:opacity-70 sm:text-base'

export function FreeAction() {
  const m = useMessages().pricing
  const { view } = useMembership()

  if (view.kind === 'loading') return <p className={FREE_BOX}>{m.checking}</p>
  if (view.kind === 'ready') {
    return (
      <p className={FREE_BOX}>{proState(view.membership) === 'free' ? m.currentPlan : m.inPro}</p>
    )
  }
  return (
    <Link
      href="/register"
      className={buttonClasses({ size: 'lg', className: 'w-full rounded-full' })}
    >
      {m.createFree}
    </Link>
  )
}

function errorText(error: MembershipActionError, m: ReturnType<typeof useMessages>['pricing']) {
  if (error === 'unauthenticated') return m.sessionExpired
  if (error === 'plan-conflict') return m.planConflict
  return m.actionFailed
}

export function ProAction() {
  const m = useMessages().pricing
  const locale = useLocale()
  const { view, busy, error, checkout } = useMembership()

  if (view.kind === 'loading') return <p className={PRO_BOX}>{m.checking}</p>
  if (view.kind === 'unavailable' || error === 'checkout-closed') {
    return <p className={PRO_BOX}>{m.proStatus}</p>
  }
  if (view.kind === 'signed-out') {
    return (
      <Link href="/login" className={PRO_BUTTON}>
        {m.signInForPro}
      </Link>
    )
  }

  const state = proState(view.membership)
  const end = view.membership.currentPeriodEnd
  const until = end ? formatPlanDay(end, locale) : ''
  if (state === 'active')
    return <p className={PRO_BOX}>{`${m.currentPlan} · ${m.proUntil(until)}`}</p>
  /* A canceled plan keeps Pro to the end of its period and the API does not take
     it back, so there is nothing to press; the button returns once it has ended. */
  if (state === 'canceled') return <p className={PRO_BOX}>{m.canceledUntil(until)}</p>

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        className={PRO_BUTTON}
        disabled={busy !== null}
        onClick={() => void checkout()}
      >
        {busy === 'checkout' ? m.upgrading : m.upgrade}
      </button>
      <p className="text-center text-xs text-white/80">{m.upgradeNote}</p>
      {error ? (
        <p role="alert" className="text-center text-sm">
          {errorText(error, m)}
        </p>
      ) : null}
    </div>
  )
}
