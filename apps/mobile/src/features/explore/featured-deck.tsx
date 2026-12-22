import type { CatalogComponent } from '@marketplace/shared'
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native'

import { resolveAccessTier } from '../../data/catalog-filter'
import { useLocale } from '../../i18n/locale-context'
import { useTheme } from '../../theme/theme-context'
import { RADII, SPACING } from '../../theme/tokens'
import { ScalePressable, TierBadge } from '../../ui/primitives'

interface FeaturedDeckProps {
  items: readonly CatalogComponent[]
  onOpenComponent: (item: CatalogComponent) => void
}

export function FeaturedDeck({ items, onOpenComponent }: FeaturedDeckProps) {
  const { palette } = useTheme()
  const { t } = useLocale()
  const { width } = useWindowDimensions()
  const cardWidth = Math.min(286, Math.max(240, width - 72))

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Text style={[styles.heading, { color: palette.foreground }]}>
          {t('exploreFeaturedHeading')}
        </Text>
        <Text style={[styles.hint, { color: palette.mutedForeground }]}>
          {t('exploreFeaturedHint')}
        </Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        snapToInterval={cardWidth + SPACING.md}
        snapToAlignment="start"
        contentContainerStyle={styles.deckContent}
      >
        {items.slice(0, 5).map((item) => {
          const tier = resolveAccessTier(item)
          return (
            <ScalePressable
              key={item.id}
              onPress={() => onOpenComponent(item)}
              accessibilityRole="button"
              accessibilityLabel={item.name}
              style={[
                styles.card,
                {
                  width: cardWidth,
                  backgroundColor: palette.surface,
                  borderColor: palette.border,
                },
              ]}
            >
              <View style={styles.cardTop}>
                <TierBadge tier={tier} label={tier === 'pro' ? t('proTier') : t('freeTier')} />
                <Text style={[styles.version, { color: palette.mutedForeground }]}>
                  v{item.latestVersion}
                </Text>
              </View>
              <Text numberOfLines={1} style={[styles.name, { color: palette.foreground }]}>
                {item.name}
              </Text>
              <Text numberOfLines={2} style={[styles.summary, { color: palette.mutedForeground }]}>
                {item.summary}
              </Text>
              <Text numberOfLines={1} style={[styles.slug, { color: palette.primary }]}>
                npx luva-ui add {item.slug}
              </Text>
            </ScalePressable>
          )
        })}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  section: {
    gap: SPACING.md,
  },
  header: {
    gap: 2,
  },
  heading: {
    fontSize: 17,
    fontWeight: '700',
  },
  hint: {
    fontSize: 12,
  },
  deckContent: {
    gap: SPACING.md,
    paddingRight: SPACING.lg,
  },
  card: {
    borderRadius: RADII.card,
    borderWidth: 1,
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  version: {
    fontSize: 12,
    fontWeight: '600',
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
  },
  summary: {
    fontSize: 13,
    lineHeight: 19,
  },
  slug: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: '600',
  },
})
