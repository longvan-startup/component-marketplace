/**
 * One plan of the pricing page: name, price, what it includes and, at the
 * bottom, the action. `featured` is the dark violet card with a fading dot
 * pattern; the other is a plain bordered card.
 */
import type { ReactNode } from 'react'

export function PlanCard({
  name,
  price,
  points,
  action,
  featured = false,
}: {
  name: string
  price: string
  points: readonly string[]
  action: ReactNode
  featured?: boolean
}) {
  return (
    <article
      className={`relative isolate flex h-full flex-col gap-7 overflow-hidden rounded-[2rem] border p-7 sm:p-9 ${
        featured
          ? 'border-transparent bg-stage bg-origin-border bg-[radial-gradient(130%_75%_at_50%_0%,var(--color-violet-600),var(--color-violet-800)_38%,transparent_78%)] text-white'
          : 'border-border bg-card'
      }`}
    >
      {featured ? (
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(color-mix(in_srgb,white_35%,transparent)_1px,transparent_1.5px)] bg-size-[18px_18px] [mask-image:linear-gradient(to_bottom,black,transparent_55%)]"
        />
      ) : null}
      <h2 className="text-2xl font-semibold tracking-tight">{name}</h2>
      <p className="flex min-h-15 items-end whitespace-nowrap text-4xl font-bold leading-none tracking-tight sm:text-5xl">
        {price}
      </p>
      <ul className="flex flex-col gap-4">
        {points.map((point) => (
          <li key={point} className="flex items-center gap-4 text-base">
            <svg
              aria-hidden="true"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="shrink-0"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
            {point}
          </li>
        ))}
      </ul>
      <div className="mt-auto pt-2">{action}</div>
    </article>
  )
}
