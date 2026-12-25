/**
 * The three categories: name, how many components it holds and a large drawing.
 * Each card slides over the one before it, like the web on phones.
 */
import type { CatalogCategory, CatalogComponent } from '@marketplace/shared'
import type { ComponentType } from 'react'
import { StyleSheet } from 'react-native'

import { useSectionView } from '../../../effects/in-view'
import { useClock } from '../../../effects/use-clock'
import { catalogCopy } from '../../../i18n/catalog/catalog'
import { useLocale } from '../../../i18n/locale-context'
import { ScalePressable } from '../../../ui/primitives'
import { CardDeck } from '../deck/card-deck'
import { FaderScene, PanelScene, TrailScene } from '../deck/scenes/category-scenes'
import type { SceneProps } from '../deck/scenes/scene'
import { type DeckTone, TallCard } from '../deck/tall-card'

interface CategoryCardsProps {
  items: readonly CatalogComponent[]
  onOpenCatalog: (category: CatalogCategory) => void
}

const CATEGORIES: readonly {
  id: CatalogCategory
  Art: ComponentType<SceneProps>
  tone: DeckTone
}[] = [
  { id: 'animation', Art: TrailScene, tone: 'violet' },
  { id: 'react-component', Art: PanelScene, tone: 'lilac' },
  { id: 'tool', Art: FaderScene, tone: 'night' },
]

export function CategoryCards({ items, onOpenCatalog }: CategoryCardsProps) {
  const { t, locale } = useLocale()
  const { onScreen } = useSectionView()
  const clock = useClock(onScreen)

  return (
    <CardDeck
      title={t('exploreCategoriesHeading')}
      gap={32}
      cards={CATEGORIES.map(({ id, Art, tone }, index) => {
        const count = items.filter((item) => item.category === id).length
        const name = catalogCopy[locale].categories[id]
        const total = `${count} ${t(count === 1 ? 'exploreComponentCountOne' : 'exploreComponentCountSuffix')}`

        return {
          id,
          content: (
            <ScalePressable
              onPress={() => onOpenCatalog(id)}
              accessibilityRole="button"
              accessibilityLabel={`${name}, ${total}`}
              style={styles.card}
            >
              <TallCard tone={tone} index={index} title={name} text={total}>
                <Art clock={clock} />
              </TallCard>
            </ScalePressable>
          ),
        }
      })}
    />
  )
}

const styles = StyleSheet.create({
  card: { flexGrow: 1 },
})
