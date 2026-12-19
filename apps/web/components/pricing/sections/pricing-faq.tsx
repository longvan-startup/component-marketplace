'use client'

/** Smooth interruptible hairline accordion FAQ using CSS Grid height + opacity/blur choreography. */
import { useState } from 'react'
import type { PricingFaqItem } from '../../../i18n/messages/pricing/details'

export function PricingFaq({
  heading,
  items,
}: {
  heading: string
  items: readonly PricingFaqItem[]
}) {
  const [openId, setOpenId] = useState<string | null>(items[2]?.id ?? null)

  return (
    <section aria-label={heading} className="mt-6 w-full">
      <h2 className="sr-only">{heading}</h2>
      <div className="divide-y divide-border/80 border-y border-border/80">
        {items.map((item) => {
          const open = openId === item.id
          return (
            <div key={item.id}>
              <button
                type="button"
                aria-expanded={open}
                data-pricing-faq={item.id}
                onClick={() => setOpenId(open ? null : item.id)}
                className="group flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left text-sm font-semibold text-foreground transition-colors duration-200 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-base"
              >
                <span>{item.question}</span>
                <span
                  aria-hidden="true"
                  className={`grid size-6 shrink-0 place-items-center text-muted-foreground transition-[transform,color] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:text-foreground motion-reduce:transition-none ${
                    open ? 'rotate-45 text-foreground' : ''
                  }`}
                >
                  <svg
                    aria-hidden="true"
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  >
                    <path d="M12 5v14M5 12h14" strokeLinecap="round" />
                  </svg>
                </span>
              </button>
              <div
                aria-hidden={!open}
                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${
                  open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden">
                  <p
                    className={`pb-5 pr-8 text-sm leading-6 text-muted-foreground transition-[transform,filter] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${
                      open ? 'translate-y-0 blur-0' : '-translate-y-1.5 blur-[2px]'
                    }`}
                  >
                    {item.answer}
                  </p>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
