/** Gallery card: moving poster, pills, heart and caption. */
import type { CatalogComponent } from '@marketplace/shared'
import { LinearGradient } from 'expo-linear-gradient'
import { useRef } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { resolveAccessTier } from '../../../data/catalog/catalog-view'
import { componentText } from '../../../data/web-copy/demo'
import { useSectionView } from '../../../effects/in-view'
import { useClock } from '../../../effects/use-clock'
import { catalogCopy } from '../../../i18n/catalog/catalog'
import { useLocale } from '../../../i18n/locale-context'
import { alpha, BLACK, VIOLET, WHITE, ZINC } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { ScalePressable } from '../../../ui/primitives'
import { StageCategoryPill, StageDeprecatedPill, StageTierPill } from '../../../ui/stage-pills'
import { MONO } from '../../../ui/typography/fonts'
import { Text } from '../../../ui/typography/text'
import type { OriginRect } from '../bench/use-bench-motion'
import { ComponentPoster } from '../posters/component-poster'
import { FavoriteButton } from './favorite-button'
import { useCardEntrance } from './use-card-entrance'

interface CatalogCardProps {
  item: CatalogComponent
  index: number
  filterKey: string
  direction: number
  /** false for cards added by "load more", which appear in place */
  animate: boolean
  saved: boolean
  activeTag: string | null
  onToggleSave: (slug: string) => void
  onSelectTag: (tag: string) => void
  onOpen: (item: CatalogComponent, origin: OriginRect) => void
}

export function CatalogCard(props: CatalogCardProps) {
  const { item, saved, activeTag, onToggleSave, onSelectTag, onOpen } = props
  const { locale } = useLocale()
  const { palette } = useTheme()
  const m = catalogCopy[locale]
  const { near, onScreen } = useSectionView()
  const clock = useClock(onScreen)
  const card = useRef<React.ComponentRef<typeof View>>(null)
  const entrance = useCardEntrance(props.index, props.filterKey, props.direction, props.animate)

  const open = () =>
    card.current?.measureInWindow((x, y, width, height) => onOpen(item, { x, y, width, height }))

  return (
    <Animated.View style={entrance}>
      <ScalePressable
        scaleTo={0.985}
        onPress={open}
        accessibilityRole="button"
        accessibilityLabel={m.open(item.name)}
        style={[styles.shadow, { borderColor: alpha(palette.border, 0.8) }]}
      >
        <View ref={card} collapsable={false} style={styles.card}>
          {near ? <ComponentPoster item={item} clock={clock} shade /> : null}
          <View style={styles.pills}>
            <StageCategoryPill label={m.categories[item.category]} />
            <View style={styles.pillGroup}>
              {item.isDeprecated ? <StageDeprecatedPill label={m.deprecation.badge} /> : null}
              <StageTierPill isPro={resolveAccessTier(item) === 'pro'} />
              <FavoriteButton
                name={item.name}
                saved={saved}
                onToggle={() => onToggleSave(item.slug)}
              />
            </View>
          </View>
          <LinearGradient
            colors={[alpha(ZINC[950], 0), alpha(ZINC[950], 0.92), ZINC[950]]}
            locations={[0, 0.5, 1]}
            style={styles.caption}
          >
            <View style={styles.row}>
              <Text numberOfLines={1} style={styles.name}>
                {item.name}
              </Text>
              <Text style={styles.version}>v{item.latestVersion}</Text>
            </View>
            <Text numberOfLines={1} style={styles.summary}>
              {componentText(item, locale).summary}
            </Text>
            <View style={[styles.row, styles.meta]}>
              <View style={styles.tags}>
                <Text style={styles.author}>@{item.author}</Text>
                {item.tags.length > 0 ? <Text style={styles.author}>·</Text> : null}
                {item.tags.slice(0, 2).map((tag) => (
                  <Pressable
                    key={tag}
                    onPress={() => onSelectTag(tag.toLowerCase())}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel={m.filterByTag(tag)}
                  >
                    <Text
                      style={[
                        styles.author,
                        styles.tag,
                        tag.toLowerCase() === activeTag && {
                          color: VIOLET[200],
                          backgroundColor: alpha(palette.primary, 0.25),
                        },
                      ]}
                    >
                      #{tag}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <View style={styles.preview}>
                <Text style={styles.previewText}>{m.preview}</Text>
              </View>
            </View>
          </LinearGradient>
        </View>
      </ScalePressable>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  shadow: {
    borderRadius: 24,
    borderWidth: 1,
    boxShadow: `0 14px 30px -16px ${alpha(BLACK, 0.45)}`,
  },
  card: {
    /* 340 with the border, as on the web */
    height: 338,
    borderRadius: 23,
    overflow: 'hidden',
    justifyContent: 'space-between',
    backgroundColor: ZINC[950],
  },
  pills: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    padding: 14,
  },
  pillGroup: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  caption: { paddingHorizontal: 16, paddingTop: 56, paddingBottom: 16 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  name: {
    flex: 1,
    color: WHITE,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  version: {
    fontFamily: MONO,
    fontSize: 10,
    lineHeight: 15,
    color: ZINC[200],
    borderRadius: 6,
    borderWidth: 1,
    borderColor: alpha(WHITE, 0.15),
    backgroundColor: alpha(ZINC[900], 0.9),
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  summary: { marginTop: 4, fontSize: 12, lineHeight: 20, color: alpha(ZINC[300], 0.9) },
  meta: { marginTop: 12 },
  tags: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, overflow: 'hidden' },
  author: { fontFamily: MONO, fontSize: 11, lineHeight: 16.5, color: ZINC[400] },
  tag: { paddingHorizontal: 4, paddingVertical: 2, borderRadius: 4 },
  preview: {
    height: 28,
    justifyContent: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: alpha(WHITE, 0.2),
    backgroundColor: alpha(ZINC[900], 0.85),
    paddingHorizontal: 12,
  },
  previewText: { fontSize: 12, lineHeight: 16, fontWeight: '500', color: WHITE },
})
