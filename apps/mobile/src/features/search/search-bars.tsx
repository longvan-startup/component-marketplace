/** Category tabs above the results and the catalog link below them. */
import type { CatalogCategory } from '@marketplace/shared'
import { StyleSheet, View } from 'react-native'
import { catalogCopy } from '../../i18n/catalog/catalog'
import { useLocale } from '../../i18n/locale-context'
import { layoutCopy } from '../../i18n/shell/layout'
import { COLOR_FADE } from '../../motion/color-fade'
import { alpha } from '../../theme/scale'
import { useTheme } from '../../theme/theme-context'
import { ScalePressable } from '../../ui/primitives'
import { Text } from '../../ui/typography/text'

const CATEGORIES = [null, 'animation', 'react-component', 'tool'] as const

export function SearchCategoryBar({
  category,
  count,
  onSelect,
}: {
  category: CatalogCategory | null
  count: number
  onSelect: (category: CatalogCategory | null) => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = layoutCopy[locale].search
  return (
    <View
      style={[
        styles.bar,
        styles.top,
        { backgroundColor: alpha(palette.muted, 0.4), borderBottomColor: palette.border },
      ]}
    >
      <View style={styles.tabs}>
        {CATEGORIES.map((id) => {
          const active = id === category
          return (
            <ScalePressable
              key={id ?? 'all'}
              onPress={() => onSelect(id)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              style={[
                styles.tab,
                COLOR_FADE,
                { backgroundColor: alpha(palette.foreground, active ? 1 : 0) },
              ]}
            >
              <Text
                style={[
                  styles.tabText,
                  { color: active ? palette.background : palette.mutedForeground },
                ]}
              >
                {id ? catalogCopy[locale].categories[id] : m.allCategories}
              </Text>
            </ScalePressable>
          )
        })}
      </View>
      <Text
        accessibilityLiveRegion="polite"
        style={[styles.count, { color: palette.mutedForeground }]}
      >
        {m.resultsCount(count)}
      </Text>
    </View>
  )
}

export function SearchFooterBar({ query, onViewAll }: { query: string; onViewAll: () => void }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = layoutCopy[locale].search
  const needle = query.trim()
  return (
    <View
      style={[
        styles.bar,
        styles.bottom,
        { backgroundColor: alpha(palette.muted, 0.35), borderTopColor: palette.border },
      ]}
    >
      <ScalePressable onPress={onViewAll} accessibilityRole="link" style={styles.link}>
        <Text style={[styles.tabText, { color: palette.primary }]}>
          {needle ? m.viewAllFor(needle) : m.viewAll}
        </Text>
      </ScalePressable>
    </View>
  )
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  top: { borderBottomWidth: 1 },
  bottom: { borderTopWidth: 1 },
  tabs: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tab: { minHeight: 44, justifyContent: 'center', borderRadius: 999, paddingHorizontal: 12 },
  tabText: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
  count: { fontSize: 12, lineHeight: 16 },
  link: { minHeight: 44, justifyContent: 'center' },
})
