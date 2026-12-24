/** Curated exhibition: heading row, the 3D arc stage and its dock. */
import type { CatalogComponent } from '@marketplace/shared'
import { useMemo, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { GestureDetector } from 'react-native-gesture-handler'

import { DotBackdrop } from '../../effects/dot-backdrop'
import { useSectionView } from '../../effects/in-view'
import { useClock } from '../../effects/use-clock'
import { useLocale } from '../../i18n/locale-context'
import { alpha, VIOLET } from '../../theme/scale'
import { useTheme } from '../../theme/theme-context'
import { ScalePressable } from '../../ui/primitives'
import { MONO } from '../../ui/typography/fonts'
import { Text } from '../../ui/typography/text'
import type { OriginRect } from '../catalog/bench/use-bench-motion'
import { ArcCard } from './arc/arc-card'
import { ArcDock } from './arc/arc-dock'
import { ARC, ringDelta } from './arc/arc-math'
import { useArcRing } from './arc/use-arc-ring'

const FEATURED_COUNT = 7

interface FeaturedDeckProps {
  items: readonly CatalogComponent[]
  onOpenComponent: (item: CatalogComponent, origin: OriginRect) => void
  onBrowseAll: () => void
}

export function FeaturedDeck({ items, onOpenComponent, onBrowseAll }: FeaturedDeckProps) {
  const { palette } = useTheme()
  const { t } = useLocale()
  const { onScreen } = useSectionView()
  const clock = useClock(onScreen)
  const [stageWidth, setStageWidth] = useState(0)
  const deck = useMemo(() => items.slice(0, FEATURED_COUNT), [items])
  const ring = useArcRing(deck.length, onScreen)

  if (deck.length === 0) return null

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={[styles.eyebrow, { color: palette.primary }]}>
            {t('exploreFeaturedEyebrow')}
          </Text>
          <Text accessibilityRole="header" style={[styles.heading, { color: palette.foreground }]}>
            {t('exploreFeaturedHeading')}
          </Text>
        </View>
        <ScalePressable
          onPress={onBrowseAll}
          hitSlop={8}
          accessibilityRole="button"
          style={[styles.browse, { backgroundColor: palette.surface, borderColor: palette.border }]}
        >
          <Text style={[styles.browseText, { color: palette.foreground }]}>
            {t('exploreBrowseAll')}
          </Text>
        </ScalePressable>
      </View>

      <GestureDetector gesture={ring.pan}>
        <View
          collapsable={false}
          onLayout={(event) => setStageWidth(event.nativeEvent.layout.width)}
          style={[
            styles.stage,
            { backgroundColor: alpha(palette.muted, 0.35), borderColor: palette.border },
          ]}
        >
          {stageWidth > 0 ? (
            <DotBackdrop
              width={stageWidth}
              height={ARC.stageHeight}
              spacing={28}
              radius={1.1}
              color={alpha(palette.foreground, 0.08)}
              fade="ellipse"
              glow={alpha(VIOLET[500], 0.24)}
            />
          ) : null}
          {deck.map((item, index) => (
            <ArcCard
              key={item.id}
              item={item}
              index={index}
              count={deck.length}
              isCenter={index === ring.activeIndex}
              zIndex={100 - Math.abs(ringDelta(index, ring.activeIndex, deck.length)) * 25}
              position={ring.position}
              velocity={ring.velocity}
              clock={clock}
              onPress={(origin) => {
                if (index === ring.activeIndex) onOpenComponent(item, origin)
                else ring.orbitTo(index)
              }}
            />
          ))}
        </View>
      </GestureDetector>

      <ArcDock
        items={deck}
        activeIndex={ring.activeIndex}
        onSelect={ring.orbitTo}
        onStep={ring.step}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  section: { gap: 24 },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 16,
  },
  headerText: { flex: 1, gap: 4 },
  eyebrow: {
    fontFamily: MONO,
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '500',
    letterSpacing: 1.54,
    textTransform: 'uppercase',
  },
  heading: { fontSize: 24, lineHeight: 32, fontWeight: '600', letterSpacing: -0.6 },
  browse: { paddingHorizontal: 16, paddingVertical: 6, borderRadius: 999, borderWidth: 1 },
  browseText: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
  stage: { height: ARC.stageHeight, borderRadius: 32, borderWidth: 1, overflow: 'hidden' },
})
