'use client'

import { useRef } from 'react'
import { Card } from '../../ui/card'
import { DeckArt } from '../deck/deck-art'
import { useCardDeck } from '../deck/use-card-deck'
import { useWhyMotion } from '../why/why-motion'
import { WhyStage } from '../why/why-stage'

/* distance between the rows of drawings on phones */
const ROW_STEPS = [80, 72, 84]

export type WhyItem = { title: string; body: string }

/**
 * The reasons to pick Luva UI, as three numbered cards with animated visual
 * stages, blur-rise scroll entrance, and mouse-following violet light. On phones
 * each card slides over the one before it.
 */
export function WhyGrid({ items }: { items: readonly WhyItem[] }) {
  const listRef = useRef<HTMLOListElement>(null)
  useWhyMotion(listRef)
  useCardDeck(listRef)

  return (
    <ol ref={listRef} className="card-deck-list grid grid-cols-1 gap-6 lg:grid-cols-3">
      {items.map((item, index) => (
        <li key={item.title} className="min-w-0">
          <div data-deck-card="" className="h-full">
            <Card className="group relative flex h-full flex-col gap-4 overflow-hidden p-4 transition-all duration-300 hover:-translate-y-1 hover:border-primary/45 hover:shadow-[0_18px_40px_-14px_color-mix(in_srgb,var(--color-violet-600)_28%,transparent)]">
              <span
                data-light=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-0 [background:radial-gradient(280px_circle_at_var(--mx,50%)_var(--my,50%),color-mix(in_srgb,var(--color-violet-400)_30%,transparent),transparent_70%)]"
              />
              <div
                data-deck-stage=""
                aria-hidden="true"
                className="relative h-28 overflow-hidden rounded-xl border border-border/70 bg-primary/6 bg-[radial-gradient(color-mix(in_srgb,var(--color-primary)_20%,transparent)_1px,transparent_1px)] bg-size-[14px_14px]"
              >
                <DeckArt
                  step={ROW_STEPS[index] ?? 80}
                  narrow={index === 1}
                  still={<WhyStage index={index} />}
                  className="h-full"
                >
                  <WhyStage index={index} />
                </DeckArt>
                <span className="absolute right-2.5 top-2 rounded-[6px] border border-primary/25 bg-card/85 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-primary backdrop-blur-xs">
                  {String(index + 1).padStart(2, '0')}
                </span>
              </div>
              <div className="relative flex flex-col gap-1.5 px-2 pb-1">
                <h3 data-deck-title="" className="text-lg font-semibold tracking-tight">
                  {item.title}
                </h3>
                <p data-deck-text="" className="text-sm leading-6 text-muted-foreground">
                  {item.body}
                </p>
              </div>
            </Card>
          </div>
        </li>
      ))}
    </ol>
  )
}
