/** Blurred row of the next cards fading into the page, with load-more buttons. */
import type { CatalogComponent } from '@marketplace/shared'
import { LinearGradient } from 'expo-linear-gradient'
import { StyleSheet, View } from 'react-native'

import { BATCH_STEP } from '../../../data/catalog/catalog-view'
import { catalogCopy } from '../../../i18n/catalog/catalog'
import { useLocale } from '../../../i18n/locale-context'
import { alpha, WHITE, ZINC } from '../../../theme/scale'
import { SHADOW } from '../../../theme/shadows'
import { useTheme } from '../../../theme/theme-context'
import { ScalePressable } from '../../../ui/primitives'
import { MONO } from '../../../ui/typography/fonts'
import { Text } from '../../../ui/typography/text'
import { ComponentPoster } from '../posters/component-poster'

export function RevealVeil({
  teaser,
  remaining,
  total,
  proOnly,
  onLoadMore,
  onShowAll,
}: {
  teaser: CatalogComponent
  remaining: number
  total: number
  proOnly: boolean
  onLoadMore: () => void
  onShowAll: () => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = catalogCopy[locale]
  const batch = Math.min(BATCH_STEP, remaining)
  return (
    <View style={styles.veil}>
      <View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[styles.teaser, { borderColor: alpha(palette.border, 0.6) }]}
      >
        <ComponentPoster item={teaser} />
        {teaser.accessTier === 'pro' ? (
          <View style={[styles.pro, { backgroundColor: palette.primary }]}>
            <Text style={[styles.proText, { color: palette.primaryForeground }]}>PRO</Text>
          </View>
        ) : null}
        <LinearGradient
          colors={[alpha(ZINC[950], 0), alpha(ZINC[950], 0.9), ZINC[950]]}
          style={styles.caption}
        >
          <Text numberOfLines={1} style={styles.name}>
            {teaser.name}
          </Text>
        </LinearGradient>
      </View>
      <LinearGradient
        pointerEvents="none"
        colors={[
          alpha(palette.background, 0.05),
          alpha(palette.background, 0.8),
          palette.background,
        ]}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.action}>
        <Text style={[styles.title, { color: palette.foreground }]}>
          {proOnly ? m.revealProTitle(remaining) : m.revealTitle(remaining)}
        </Text>
        <Text style={[styles.hint, { color: palette.mutedForeground }]}>
          {proOnly ? m.revealProHint : m.revealHint}
        </Text>
        <View style={styles.buttons}>
          <ScalePressable
            onPress={onLoadMore}
            accessibilityRole="button"
            style={[styles.button, styles.primary, { backgroundColor: palette.primary }]}
          >
            <Text style={[styles.buttonText, { color: palette.primaryForeground }]}>
              {proOnly ? m.loadMorePro(batch) : m.loadMore(batch)}
            </Text>
          </ScalePressable>
          <ScalePressable
            onPress={onShowAll}
            accessibilityRole="button"
            style={[
              styles.button,
              styles.outline,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}
          >
            <Text style={[styles.buttonText, { color: palette.foreground }]}>
              {m.showAll(total)}
            </Text>
          </ScalePressable>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  veil: { height: 254, marginTop: -4, overflow: 'hidden' },
  teaser: {
    height: 240,
    marginTop: 4,
    borderRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
    opacity: 0.65,
    backgroundColor: ZINC[950],
    filter: [{ blur: 3 }],
  },
  pro: {
    position: 'absolute',
    top: 14,
    right: 14,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  proText: { fontFamily: MONO, fontSize: 11, lineHeight: 16.5, fontWeight: '700' },
  caption: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 16,
  },
  name: { fontSize: 14, lineHeight: 20, fontWeight: '600', color: alpha(WHITE, 0.9) },
  action: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 16,
    paddingHorizontal: 16,
    alignItems: 'center',
    gap: 4,
  },
  title: { fontSize: 18, lineHeight: 28, fontWeight: '600', letterSpacing: -0.45 },
  hint: { fontSize: 12, lineHeight: 20, textAlign: 'center' },
  buttons: {
    marginTop: 8,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
  },
  primary: { boxShadow: SHADOW.sm },
  button: { minHeight: 44, justifyContent: 'center', borderRadius: 12, paddingHorizontal: 20 },
  outline: { borderWidth: 1, paddingHorizontal: 16 },
  buttonText: { fontSize: 14, lineHeight: 20, fontWeight: '500' },
})
