'use client'

import { useLocale } from '@marketplace/web-kit/i18n/locale'
import { AuthStatusBanner } from '@marketplace/web-kit/session/auth-status-banner'
import { Button, buttonClasses } from '@marketplace/web-kit/ui/button'
import { Card } from '@marketplace/web-kit/ui/card'
import Link from 'next/link'
import { useState } from 'react'
import { formatPlanDay } from '../../../features/membership/membership-format'
import { proState } from '../../../features/membership/membership-source'
import { useMessages } from '../../../i18n/client'
import { useMembership } from '../../membership/membership-provider'

/**
 * The plan card of the account page: which plan the user is on, until when,
 * and a two-step cancel. It shows nothing to a guest, because the page already
 * asks a guest to sign in. Reads the plan from `MembershipProvider`, so a
 * profile page can reuse it as is.
 */
export function MembershipCard() {
  const { account: m, pricing } = useMessages()
  const locale = useLocale()
  const { view, busy, error, cancel, reload } = useMembership()
  const [asking, setAsking] = useState(false)

  if (view.kind === 'signed-out') return null

  const state = view.kind === 'ready' ? proState(view.membership) : 'free'
  const end = view.kind === 'ready' ? view.membership.currentPeriodEnd : null
  const until = end ? formatPlanDay(end, locale) : ''

  return (
    <Card className="p-5 sm:p-6">
      <section aria-labelledby="plan-heading" className="flex flex-col gap-4">
        <h2 id="plan-heading" className="text-lg font-semibold tracking-tight">
          {m.planTitle}
        </h2>

        {view.kind === 'loading' ? (
          <p role="status" className="text-sm text-muted-foreground">
            {m.planChecking}
          </p>
        ) : view.kind === 'unavailable' ? (
          <div className="flex flex-col items-start gap-3">
            <AuthStatusBanner variant="error">{m.planUnavailable}</AuthStatusBanner>
            <Button variant="secondary" className="min-h-11" onClick={() => void reload()}>
              {m.retry}
            </Button>
          </div>
        ) : state === 'free' ? (
          <div className="flex flex-col items-start gap-3">
            <p className="text-sm text-muted-foreground">{m.planFree}</p>
            <Link
              href="/pricing"
              className={buttonClasses({ variant: 'primary', size: 'md', className: 'min-h-11' })}
            >
              {m.planSeePlans}
            </Link>
          </div>
        ) : (
          <div className="flex flex-col items-start gap-3">
            <p className="text-sm font-medium">
              {state === 'canceled' ? pricing.canceledUntil(until) : pricing.proUntil(until)}
            </p>
            <p className="text-sm text-muted-foreground">
              {state === 'canceled' ? m.planCanceled : m.planPro}
              {view.kind === 'ready' && view.membership.provider === 'mock'
                ? ` ${pricing.upgradeNote}`
                : ''}
            </p>
            {state === 'canceled' ? null : asking ? (
              <div className="flex flex-col items-start gap-3">
                <p className="text-sm font-medium">{m.planCancelAsk}</p>
                <div className="flex flex-wrap gap-3">
                  <Button
                    variant="danger"
                    className="min-h-11"
                    loading={busy === 'cancel'}
                    onClick={() => void cancel().then(() => setAsking(false))}
                  >
                    {m.planCancelConfirm}
                  </Button>
                  <Button
                    variant="secondary"
                    className="min-h-11"
                    disabled={busy === 'cancel'}
                    onClick={() => setAsking(false)}
                  >
                    {m.cancel}
                  </Button>
                </div>
              </div>
            ) : (
              <Button variant="danger" className="min-h-11" onClick={() => setAsking(true)}>
                {m.planCancel}
              </Button>
            )}
            {error ? (
              <AuthStatusBanner variant="error">{m.planCancelFailed}</AuthStatusBanner>
            ) : null}
          </div>
        )}
      </section>
    </Card>
  )
}
