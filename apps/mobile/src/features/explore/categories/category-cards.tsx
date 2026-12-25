/**
 * The three categories: a drawing on a tinted stage, then the name and how many
 * components it holds. Each card slides over the one before it, like the web on phones.
 */
import type { CatalogCategory, CatalogComponent } from '@marketplace/shared'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { DotBackdrop } from '../../../effects/dot-backdrop'
import { useSectionView } from '../../../effects/in-view'
import { useClock } from '../../../effects/use-clock'
import { catalogCopy } from '../../../i18n/catalog/catalog'
import { useLocale } from '../../../i18n/locale-context'
import { alpha } from '../../../theme/scale'
import { SHADOW } from '../../../theme/shadows'
import { useTheme } from '../../../theme/theme-context'
import { ScalePressable } from '../../../ui/primitives'
import { MONO } from '../../../ui/typography/fonts'
import { Text } from '../../../ui/typography/text'
import { CardDeck, narrowZoom } from '../deck/card-deck'
import { DeckArt, type DeckDrawing } from '../deck/deck-art'
import { ComponentArt } from './component-art'
import { MotionArt } from './motion-art'
import { ToolArt } from './tool-art'

interface CategoryCardsProps {
  items: readonly CatalogComponent[]
  onOpenCatalog: (category: CatalogCategory) => void
}

const CATEGORIES: readonly {
  id: CatalogCategory
  Art: DeckDrawing
  /** distance between the rows of drawings in a tall card */
  step: number
}[] = [
  { id: 'animation', Art: MotionArt, step: 100 },
  { id: 'react-component', Art: ComponentArt, step: 114 },
  { id: 'tool', Art: ToolArt, step: 114 },
]
const STAGE_HEIGHT = 176

export function CategoryCards({ items, onOpenCatalog }: CategoryCardsProps) {
  const { palette } = useTheme()
  const { t, locale } = useLocale()
  const { onScreen } = useSectionView()
  const clock = useClock(onScreen)
  const [stage, setStage] = useState({ width: 0, height: 0 })

  return (
    <CardDeck
      title={t('exploreCategoriesHeading')}
      gap={32}
      cards={CATEGORIES.map(({ id, Art, step }, index) => {
        const count = items.filter((item) => item.category === id).length
        const name = catalogCopy[locale].categories[id]
        const total = `${count} ${t(count === 1 ? 'exploreComponentCountOne' : 'exploreComponentCountSuffix')}`

        return {
          id,
          content: (zoom) => (
            <ScalePressable
              onPress={() => onOpenCatalog(id)}
              accessibilityRole="button"
              accessibilityLabel={`${name}, ${total}`}
              style={[
                styles.card,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}
            >
              <View
                onLayout={(event) => setStage(event.nativeEvent.layout)}
                style={[styles.stage, { backgroundColor: alpha(palette.primary, 0.08) }]}
              >
                {stage.width > 0 ? (
                  <DotBackdrop
                    width={stage.width}
                    height={stage.height}
                    spacing={16}
                    radius={1}
                    color={alpha(palette.primary, 0.22)}
                  />
                ) : null}
                <DeckArt
                  Art={Art}
                  clock={clock}
                  zoom={id === 'animation' ? zoom : narrowZoom(zoom)}
                  step={step}
                />
                <Text style={[styles.index, { color: palette.primary }]}>
                  {String(index + 1).padStart(2, '0')}
                </Text>
              </View>
              <View style={styles.copy}>
                <Text
                  style={[styles.name, zoom > 1 && styles.bigName, { color: palette.foreground }]}
                >
                  {name}
                </Text>
                <View style={[styles.pill, { backgroundColor: alpha(palette.primary, 0.12) }]}>
                  <Text style={[styles.count, { color: palette.primary }]}>{total}</Text>
                </View>
              </View>
            </ScalePressable>
          ),
        }
      })}
    />
  )
}

const styles = StyleSheet.create({
  card: {
    flexGrow: 1,
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    gap: 16,
    boxShadow: SHADOW.lg,
  },
  stage: {
    flexGrow: 1,
    minHeight: STAGE_HEIGHT,
    borderRadius: 12,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  index: {
    position: 'absolute',
    top: 8,
    right: 12,
    fontFamily: MONO,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
  },
  copy: { alignItems: 'flex-end', gap: 8, paddingHorizontal: 12, paddingBottom: 8 },
  name: { fontSize: 20, lineHeight: 28, fontWeight: '600', letterSpacing: -0.5 },
  bigName: { fontSize: 28, lineHeight: 36, letterSpacing: -0.7 },
  pill: { height: 28, paddingHorizontal: 12, borderRadius: 999, justifyContent: 'center' },
  count: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
})
