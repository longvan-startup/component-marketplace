/**
 * One category of the home fan: a drawing on a tinted stage, then the name and
 * how many components it holds. The text sits on the right because in the fan
 * the card before covers the left edge.
 */
import type { CatalogCategory } from '@marketplace/shared'
import Link from 'next/link'
import { Card } from '../../ui/card'
import { DeckArt } from '../deck/deck-art'
import { CategoryArt } from './category-art'

export function CategoryCard({
  category,
  index,
  name,
  count,
}: {
  category: CatalogCategory
  index: number
  name: string
  count: string
}) {
  return (
    <Link
      href={`/components?category=${category}`}
      className="group block h-full rounded-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Card className="flex h-full flex-col gap-4 p-3 shadow-lg transition-colors group-hover:border-primary/60">
        <div
          data-deck-stage=""
          aria-hidden="true"
          className="relative flex h-44 items-center justify-center overflow-hidden rounded-xl bg-primary/8 bg-[radial-gradient(color-mix(in_srgb,var(--color-primary)_22%,transparent)_1px,transparent_1px)] bg-size-[16px_16px]"
        >
          <DeckArt
            step={category === 'animation' ? 100 : 114}
            narrow={category !== 'animation'}
            still={<CategoryArt category={category} still />}
          >
            <CategoryArt category={category} />
          </DeckArt>
          <span className="absolute right-3 top-2 font-mono text-xs font-medium text-primary">
            {String(index + 1).padStart(2, '0')}
          </span>
        </div>
        <div className="flex flex-col items-end gap-2 px-3 pb-2 text-right">
          <span data-deck-title="" className="text-xl font-semibold tracking-tight">
            {name}
          </span>
          <span className="inline-flex h-7 items-center whitespace-nowrap rounded-badge bg-primary/12 px-3 text-xs font-medium text-primary">
            {count}
          </span>
        </div>
      </Card>
    </Link>
  )
}
