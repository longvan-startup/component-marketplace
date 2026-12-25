'use client'

import { useRef } from 'react'
import { DeckCard, type DeckTone } from '../deck/deck-card'
import { WhyScene } from '../deck/scenes/why-scenes'
import { useCardDeck } from '../deck/use-card-deck'
import { useWhyMotion } from '../why/why-motion'

const TONES: readonly DeckTone[] = ['night', 'violet', 'lilac']

export type WhyItem = { title: string; body: string }

/**
 * The reasons to pick Luva UI, as three numbered cards with animated drawings,
 * blur-rise scroll entrance, and a light that follows the mouse. On phones each
 * card slides over the one before it.
 */
export function WhyGrid({ items }: { items: readonly WhyItem[] }) {
  const listRef = useRef<HTMLOListElement>(null)
  useWhyMotion(listRef)
  useCardDeck(listRef)

  return (
    <ol ref={listRef} className="card-deck-list grid grid-cols-1 gap-6 md:grid-cols-3">
      {items.map((item, index) => (
        <li key={item.title} className="min-w-0">
          <div data-deck-card="" className="h-full">
            <div className="h-full transition-transform duration-300 md:hover:-translate-y-1.5">
              <DeckCard
                tone={TONES[index] ?? 'violet'}
                index={index}
                title={<h3>{item.title}</h3>}
                text={<p>{item.body}</p>}
              >
                <WhyScene index={index} />
              </DeckCard>
            </div>
          </div>
        </li>
      ))}
    </ol>
  )
}
