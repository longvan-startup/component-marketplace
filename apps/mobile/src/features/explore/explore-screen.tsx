import type { CatalogCategory, CatalogComponent } from '@marketplace/shared'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import Animated, { FadeInDown } from 'react-native-reanimated'

import { useLocale } from '../../i18n/locale-context'
import { useTheme } from '../../theme/theme-context'
import { LAYOUT, RADII, SPACING } from '../../theme/tokens'
import { ScalePressable, VernierRule } from '../../ui/primitives'
import { FeaturedDeck } from './featured-deck'
import { TactilePreview } from './tactile-preview'

interface ExploreScreenProps {
  items: readonly CatalogComponent[]
  sourceMode: 'live' | 'demo'
  onOpenCatalog: (category?: CatalogCategory) => void
  onOpenComponent: (item: CatalogComponent) => void
}

export function ExploreScreen({
  items,
  sourceMode,
  onOpenCatalog,
  onOpenComponent,
}: ExploreScreenProps) {
  const { palette } = useTheme()
  const { t } = useLocale()
  const isLive = sourceMode === 'live'

  const categoryCards: { id: CatalogCategory; label: string; count: number }[] = [
    {
      id: 'animation',
      label: t('catAnimation'),
      count: items.filter((i) => i.category === 'animation').length,
    },
    {
      id: 'react-component',
      label: t('catReactComponent'),
      count: items.filter((i) => i.category === 'react-component').length,
    },
    { id: 'tool', label: t('catTool'), count: items.filter((i) => i.category === 'tool').length },
  ]

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
      <Animated.View entering={FadeInDown.duration(260)} style={styles.hero}>
        <View style={styles.brandRow}>
          <Text style={[styles.brandWordmark, { color: palette.foreground }]}>
            {t('brandName')}
          </Text>
          <View
            style={[
              styles.sourcePill,
              {
                backgroundColor: isLive ? palette.accentSoft : palette.muted,
                borderColor: isLive ? palette.accent : palette.border,
              },
            ]}
          >
            <View
              style={[
                styles.statusDot,
                { backgroundColor: isLive ? palette.accent : palette.mutedForeground },
              ]}
            />
            <Text
              style={[
                styles.sourceText,
                { color: isLive ? palette.accent : palette.mutedForeground },
              ]}
            >
              {isLive ? t('modeLive') : t('modeDemo')}
            </Text>
          </View>
        </View>

        <Text style={[styles.headline, { color: palette.foreground }]}>{t('exploreTitle')}</Text>
        <Text style={[styles.subtitle, { color: palette.mutedForeground }]}>
          {t('exploreSubtitle')}
        </Text>

        <ScalePressable
          onPress={() => onOpenCatalog()}
          accessibilityRole="button"
          accessibilityLabel={t('exploreOpenCatalog')}
          style={[styles.primaryCta, { backgroundColor: palette.primary }]}
        >
          <Text style={[styles.primaryCtaText, { color: palette.primaryForeground }]}>
            {t('exploreOpenCatalog')}
          </Text>
        </ScalePressable>
      </Animated.View>

      <VernierRule />
      <TactilePreview />
      <FeaturedDeck items={items} onOpenComponent={onOpenComponent} />

      <View style={styles.categorySection}>
        <Text style={[styles.sectionHeading, { color: palette.foreground }]}>
          {t('exploreCategoriesHeading')}
        </Text>
        <View style={styles.categoryRow}>
          {categoryCards.map((cat) => (
            <ScalePressable
              key={cat.id}
              onPress={() => onOpenCatalog(cat.id)}
              accessibilityRole="button"
              accessibilityLabel={cat.label}
              style={[
                styles.categoryTile,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}
            >
              <Text style={[styles.catCount, { color: palette.primary }]}>{cat.count}</Text>
              <Text numberOfLines={1} style={[styles.catLabel, { color: palette.foreground }]}>
                {cat.label}
              </Text>
            </ScalePressable>
          ))}
        </View>
      </View>

      <Text style={[styles.tip, { color: palette.mutedForeground }]}>{t('exploreSwipeTip')}</Text>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: LAYOUT.tabBarClearance,
    gap: SPACING.xl,
  },
  hero: { gap: SPACING.md },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  brandWordmark: { fontSize: 16, fontWeight: '800', letterSpacing: -0.3 },
  sourcePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.chip,
    borderWidth: 1,
  },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  sourceText: { fontSize: 11, fontWeight: '600' },
  headline: { fontSize: 28, lineHeight: 34, fontWeight: '800', letterSpacing: -0.6 },
  subtitle: { fontSize: 14, lineHeight: 21 },
  primaryCta: {
    minHeight: 48,
    borderRadius: RADII.control,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
  },
  primaryCtaText: { fontSize: 15, fontWeight: '700' },
  categorySection: { gap: SPACING.md },
  sectionHeading: { fontSize: 17, fontWeight: '700' },
  categoryRow: { flexDirection: 'row', gap: SPACING.sm },
  categoryTile: {
    flex: 1,
    minHeight: 74,
    borderRadius: RADII.card,
    borderWidth: 1,
    padding: SPACING.md,
    justifyContent: 'space-between',
  },
  catCount: { fontSize: 20, fontWeight: '800' },
  catLabel: { fontSize: 13, fontWeight: '600' },
  tip: { fontSize: 12, lineHeight: 18 },
})
