/** One category of the home fan: its name, how many components it holds and a drawing. */
import type { CatalogCategory } from '@marketplace/shared'
import Link from 'next/link'
import { DeckCard, type DeckTone } from '../deck/deck-card'
import { CategoryScene } from '../deck/scenes/category-scenes'

const TONES: readonly DeckTone[] = ['violet', 'lilac', 'night']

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
      className="block h-full rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <DeckCard tone={TONES[index] ?? 'violet'} index={index} title={name} text={count}>
        <CategoryScene category={category} />
      </DeckCard>
    </Link>
  )
}
