'use client'

import { prefersReducedMotion, tweenTo } from '@marketplace/web-kit/lib/gsap'
/** Phation-style pricing cards with Yearly/Monthly toggle wrapped in FreeFrame & VipFrame. */
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { useMessages } from '../../../i18n/client'
import { FreeFrame } from '../free-frame'
import { VipFrame } from '../vip-frame'

type BillingCycle = 'yearly' | 'monthly'

function CheckDot({ inverted = false }: { inverted?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full ${
        inverted
          ? 'bg-emerald-400/20 text-emerald-300'
          : 'bg-emerald-500/15 text-emerald-600 dark:bg-emerald-400/20 dark:text-emerald-300'
      }`}
    >
      <svg
        aria-hidden="true"
        width="11"
        height="11"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
      >
        <path d="M20 6 9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  )
}

export function PricingCards({
  freeAction,
  proAction,
}: {
  freeAction: ReactNode
  proAction: ReactNode
}) {
  const m = useMessages().pricing
  const [cycle, setCycle] = useState<BillingCycle>('yearly')
  const priceRef = useRef<HTMLDivElement>(null)
  const isYearly = cycle === 'yearly'

  useEffect(() => {
    const el = priceRef.current
    if (!el || prefersReducedMotion()) return
    el.dataset.cycle = cycle
    el.style.opacity = '0.35'
    el.style.transform = 'translateY(8px)'
    tweenTo(el, { opacity: 1, y: 0, duration: 0.28, ease: 'power3.out' })
  }, [cycle])

  return (
    <div className="flex flex-col gap-6">
      {/* Centered Yearly / Monthly segmented toggle */}
      <div className="flex justify-center">
        <fieldset
          aria-label={m.billingLabel}
          className="inline-flex items-center gap-1 rounded-full border border-border bg-card p-1 shadow-xs"
        >
          {(
            [
              ['yearly', m.billingYearly],
              ['monthly', m.billingMonthly],
            ] as const
          ).map(([id, label]) => {
            const active = cycle === id
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                data-billing-cycle={id}
                onClick={() => setCycle(id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                  active
                    ? 'bg-foreground text-background shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <span>{label}</span>
                {id === 'yearly' ? (
                  <span
                    className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                      active
                        ? 'bg-emerald-500 text-white'
                        : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    {m.saveBadge}
                  </span>
                ) : null}
              </button>
            )
          })}
        </fieldset>
      </div>

      {/* Two-column architectural studio plan cards */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* Free plan card wrapped in FreeFrame */}
        <FreeFrame>
          <article className="flex h-full flex-col rounded-[2rem] border border-border bg-card p-6 shadow-xs sm:p-8">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-semibold tracking-tight text-foreground">Free</h2>
              <span className="rounded-full border border-border bg-muted/60 px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                {m.freeBadge}
              </span>
            </div>

            <div className="mt-5 flex items-baseline gap-2">
              <span className="text-4xl font-bold tracking-tight tabular-nums text-foreground sm:text-5xl">
                {m.freePrice}
              </span>
              <span className="text-sm text-muted-foreground">{m.freePeriod}</span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{m.freeCaption}</p>

            <ul className="mt-7 flex flex-col gap-3.5 text-sm leading-6 text-foreground/90">
              {m.freePoints.map((point) => (
                <li key={point} className="flex items-start gap-3">
                  <CheckDot />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="mt-auto pt-8">{freeAction}</div>
          </article>
        </FreeFrame>

        {/* Pro plan card wrapped in VipFrame (crown + spinning edge beam + stars + tilt) */}
        <VipFrame>
          <article className="relative isolate flex h-full flex-col overflow-hidden rounded-[2rem] border border-transparent bg-[#101017] p-6 text-white sm:p-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(125%_70%_at_50%_0%,rgba(139,92,246,0.38),rgba(16,16,23,0)_68%)]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(rgba(255,255,255,0.22)_1px,transparent_1.2px)] bg-size-[18px_18px] [mask-image:linear-gradient(to_bottom,black,transparent_48%)]"
            />

            <div className="flex flex-wrap items-center gap-2 pr-14">
              <h2 className="text-lg font-semibold tracking-tight text-white">Pro</h2>
              <span className="rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-semibold text-primary-foreground">
                {m.proBadge}
              </span>
              <span className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 text-[11px] font-medium text-zinc-200">
                {m.demoBadge}
              </span>
            </div>

            <div ref={priceRef} className="mt-5">
              <div className="flex flex-wrap items-baseline gap-2.5">
                {isYearly ? (
                  <span className="text-2xl font-medium tabular-nums text-zinc-400 line-through decoration-rose-400/80 decoration-2">
                    {m.proYearlyStrike}
                  </span>
                ) : null}
                <span
                  data-pro-price=""
                  className="text-4xl font-bold tracking-tight tabular-nums text-white sm:text-5xl"
                >
                  {isYearly ? m.proYearlyPrice : m.proMonthlyPrice}
                </span>
                <span className="text-sm text-zinc-300">
                  {isYearly ? m.proYearlyPeriod : m.proMonthlyPeriod}
                </span>
              </div>
              <p className="mt-2 text-sm text-zinc-300">
                {isYearly ? m.proYearlyCaption : m.proMonthlyCaption}
              </p>
            </div>

            <ul className="mt-7 flex flex-col gap-3.5 text-sm leading-6 text-zinc-100">
              {m.proPoints.map((point) => (
                <li key={point} className="flex items-start gap-3">
                  <CheckDot inverted />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="mt-auto pt-8">{proAction}</div>
          </article>
        </VipFrame>
      </div>

      <p className="text-center text-xs text-muted-foreground">{m.billingFootnote}</p>
    </div>
  )
}
