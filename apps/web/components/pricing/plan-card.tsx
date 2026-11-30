/**
 * One plan of the pricing board. Both cards list the same rows, so a missing
 * right reads as a dash on the same line as the other plan's tick. `featured`
 * paints the card in the brand colour.
 */
import type { ReactNode } from 'react'

const TONES = {
  plain: {
    card: 'border border-border bg-card',
    rule: 'border-border',
    tick: 'bg-primary/12 text-primary',
  },
  featured: {
    card: 'bg-primary text-primary-foreground shadow-xl',
    rule: 'border-primary-foreground/25',
    tick: 'bg-primary-foreground text-primary',
  },
} as const

export function PlanCard({
  name,
  price,
  action,
  rows,
  includedLabel,
  excludedLabel,
  featured = false,
}: {
  name: string
  price: string
  action: ReactNode
  rows: readonly { label: string; included: boolean }[]
  includedLabel: string
  excludedLabel: string
  featured?: boolean
}) {
  const tone = TONES[featured ? 'featured' : 'plain']
  return (
    <article className={`flex h-full flex-col gap-6 rounded-card p-6 sm:p-8 ${tone.card}`}>
      <header className="flex flex-col gap-3">
        <h2 className="font-mono text-sm font-semibold uppercase tracking-widest">{name}</h2>
        <p className="whitespace-nowrap text-3xl font-bold tracking-tight sm:text-4xl">{price}</p>
      </header>
      {action}
      <ul className={`flex flex-col border-t ${tone.rule}`}>
        {rows.map((row) => (
          <li
            key={row.label}
            className={`flex items-center gap-3 border-b py-4 text-sm last:border-b-0 last:pb-0 ${tone.rule} ${row.included ? '' : 'text-muted-foreground'}`}
          >
            <span
              className={`flex size-6 shrink-0 items-center justify-center rounded-badge ${row.included ? tone.tick : 'bg-muted'}`}
            >
              <svg
                aria-hidden="true"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d={row.included ? 'M20 6 9 17l-5-5' : 'M6 12h12'} />
              </svg>
            </span>
            <span className="sr-only">{row.included ? includedLabel : excludedLabel}: </span>
            {row.label}
          </li>
        ))}
      </ul>
    </article>
  )
}
