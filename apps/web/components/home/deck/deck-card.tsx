/**
 * The look of a home card on every screen size: one plain colour, the words on top
 * and a large drawing below. Sizes follow the width of the card. apps/mobile keeps
 * the same card in features/explore/deck/tall-card.tsx.
 */
import type { ReactNode } from 'react'

const TONES = {
  violet: 'bg-violet-600 text-white',
  lilac: 'bg-violet-300 text-violet-ink',
  night: 'bg-violet-950 text-white',
} as const
export type DeckTone = keyof typeof TONES

export function DeckCard({
  tone,
  index,
  title,
  text,
  children,
}: {
  tone: DeckTone
  index: number
  title: ReactNode
  text: ReactNode
  children: ReactNode
}) {
  return (
    <div
      className={`@container relative flex h-full flex-col gap-3 overflow-hidden rounded-3xl pb-5 ${TONES[tone]}`}
    >
      <span
        data-light=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 [background:radial-gradient(280px_circle_at_var(--mx,50%)_var(--my,50%),color-mix(in_srgb,white_22%,transparent),transparent_70%)]"
      />
      <div className="relative flex flex-col gap-2.5 px-[7.25cqi] pt-[7.25cqi]">
        <span aria-hidden="true" className="-mb-1.5 font-mono text-xs opacity-75">
          {String(index + 1).padStart(2, '0')}
        </span>
        <div className="text-balance text-[clamp(1.25rem,9.5cqi,2.25rem)] font-bold leading-[1.12] tracking-[-0.035em] md:text-[clamp(1.125rem,8.5cqi,2.25rem)]">
          {title}
        </div>
        <div className="text-[clamp(0.875rem,4.5cqi,1rem)] leading-normal opacity-88">{text}</div>
      </div>
      <div
        aria-hidden="true"
        className="deck-scene relative aspect-[358/340] max-h-96 w-full shrink-0"
      >
        {children}
      </div>
    </div>
  )
}
