/** "Were you looking for": components whose names are close to the missing address. */
import type { CatalogComponent } from '@marketplace/shared'
import { Pressable, StyleSheet, View } from 'react-native'

import { catalogCopy } from '../../i18n/catalog/catalog'
import { useLocale } from '../../i18n/locale-context'
import { statusCopy } from '../../i18n/shell/status'
import { useTheme } from '../../theme/theme-context'
import { Text } from '../../ui/typography/text'

export function PathMatches({
  items,
  onOpen,
}: {
  items: readonly CatalogComponent[]
  onOpen: (slug: string) => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  if (items.length === 0) return null
  /* the three logo colours, one per row */
  const blocks = [
    { color: palette.primaryLight, ink: palette.stage },
    { color: palette.primary, ink: palette.primaryForeground },
    { color: palette.primaryDark, ink: palette.primaryForeground },
  ]
  const muted = { color: palette.mutedForeground }
  return (
    <View style={styles.matches}>
      <Text style={[styles.label, muted]}>{statusCopy[locale].didYouMean}</Text>
      <View
        style={[styles.list, { backgroundColor: palette.surface, borderColor: palette.border }]}
      >
        {items.map((item, index) => (
          <Pressable
            key={item.slug}
            onPress={() => onOpen(item.slug)}
            accessibilityRole="link"
            accessibilityLabel={item.name}
            style={({ pressed }) => [
              styles.row,
              index > 0 && { borderTopWidth: 1, borderTopColor: palette.border },
              pressed && { backgroundColor: palette.muted },
            ]}
          >
            <View style={[styles.block, { backgroundColor: blocks[index % 3]?.color }]}>
              <Text style={[styles.letter, { color: blocks[index % 3]?.ink }]}>
                {item.name.charAt(0)}
              </Text>
            </View>
            <Text numberOfLines={1} style={[styles.name, { color: palette.foreground }]}>
              {item.name}
            </Text>
            <Text style={[styles.category, muted]}>
              {catalogCopy[locale].categories[item.category]}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  matches: { gap: 8 },
  label: { fontSize: 14, lineHeight: 20, fontWeight: '500' },
  list: { borderRadius: 16, borderWidth: 1, overflow: 'hidden' },
  row: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  block: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  letter: { fontSize: 14, lineHeight: 20, fontWeight: '700' },
  name: { flex: 1, fontSize: 16, lineHeight: 24, fontWeight: '500' },
  category: { fontSize: 14, lineHeight: 20 },
})
