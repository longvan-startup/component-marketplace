/**
 * The drawing of a home card. On phones the card is as tall as the screen, so still
 * copies of the drawing continue above and below it and fade out (deck.css);
 * everywhere else only the drawing itself shows.
 */
import type { ReactNode } from 'react'
import { echoRows } from './deck-math'

export function DeckArt({
  step,
  narrow = false,
  still,
  className = '',
  children,
}: {
  /** distance between two rows, in px before the card enlarges the drawing */
  step: number
  narrow?: boolean
  /** the drawing without motion */
  still: ReactNode
  className?: string
  children: ReactNode
}) {
  return (
    <div data-deck-art={narrow ? 'narrow' : ''} className={`relative ${className}`}>
      {/* first in the document: the motion of the Why cards takes the first match */}
      {children}
      {echoRows(step).map(({ row, opacity }) => (
        <div
          key={row}
          data-deck-echo=""
          className="absolute inset-0 hidden"
          style={{ transform: `translateY(${row * step}px)`, opacity }}
        >
          {still}
        </div>
      ))}
    </div>
  )
}
