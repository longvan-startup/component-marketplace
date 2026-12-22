import type { CatalogComponent } from '@marketplace/shared'
import { StyleSheet, Text, View } from 'react-native'
import Animated, { FadeInDown } from 'react-native-reanimated'

import { resolveAccessTier } from '../../data/catalog-filter'
import { useLocale } from '../../i18n/locale-context'
import { useTheme } from '../../theme/theme-context'
import { RADII, SPACING } from '../../theme/tokens'
import { ScalePressable, TierBadge } from '../../ui/primitives'

interface CatalogCardProps {
  item: CatalogComponent
  index: number
  isLead?: boolean
  onPress: () => void
}

export function CatalogCard({ item, index, isLead = false, onPress }: CatalogCardProps) {
  const { palette } = useTheme()
  const { t } = useLocale()
  const tier = resolveAccessTier(item)

  const categoryLabel =
    item.category === 'animation'
      ? t('catAnimation')
      : item.category === 'tool'
        ? t('catTool')
        : t('catReactComponent')

  return (
    <Animated.View entering={FadeInDown.delay(Math.min(index, 6) * 35).duration(220)}>
      <ScalePressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${item.name}, ${tier}`}
        style={[
          styles.card,
          {
            backgroundColor: palette.surface,
            borderColor: isLead ? palette.primary : palette.border,
          },
        ]}
      >
        {isLead ? (
          <View style={[styles.leadStage, { backgroundColor: palette.stage }]}>
            <Text style={styles.leadSlug}>luva-ui/{item.slug}</Text>
            <Text style={[styles.leadVer, { color: palette.primary }]}>v{item.latestVersion}</Text>
          </View>
        ) : null}

        <View style={styles.body}>
          <View style={styles.topRow}>
            <View style={styles.metaGroup}>
              <TierBadge tier={tier} label={tier === 'pro' ? t('proTier') : t('freeTier')} />
              <Text style={[styles.categoryText, { color: palette.mutedForeground }]}>
                {categoryLabel}
              </Text>
            </View>
            {!isLead ? (
              <Text style={[styles.version, { color: palette.mutedForeground }]}>
                v{item.latestVersion}
              </Text>
            ) : null}
          </View>

          <Text style={[styles.title, { color: palette.foreground }]}>{item.name}</Text>
          <Text numberOfLines={2} style={[styles.summary, { color: palette.mutedForeground }]}>
            {item.summary}
          </Text>

          <View style={styles.tagsRow}>
            {item.tags.slice(0, 3).map((tag) => (
              <View key={tag} style={[styles.tagChip, { backgroundColor: palette.muted }]}>
                <Text style={[styles.tagText, { color: palette.mutedForeground }]}>#{tag}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScalePressable>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RADII.card,
    borderWidth: 1,
    overflow: 'hidden',
  },
  leadStage: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leadSlug: {
    color: '#F4F4F5',
    fontSize: 13,
    fontWeight: '700',
  },
  leadVer: {
    fontSize: 12,
    fontWeight: '700',
  },
  body: {
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  metaGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600',
  },
  version: {
    fontSize: 12,
    fontWeight: '600',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
  },
  summary: {
    fontSize: 13,
    lineHeight: 19,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 2,
  },
  tagChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  tagText: {
    fontSize: 11,
    fontWeight: '500',
  },
})
