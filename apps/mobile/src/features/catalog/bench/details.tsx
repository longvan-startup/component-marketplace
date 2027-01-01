/** Footer of the popup: long description, author, category and tags. */
import type { CatalogComponent } from '@marketplace/shared'
import { StyleSheet, View } from 'react-native'

import { componentText } from '../../../data/web-copy/demo'
import { benchCopy } from '../../../i18n/catalog/bench'
import { catalogCopy } from '../../../i18n/catalog/catalog'
import { useLocale } from '../../../i18n/locale-context'
import { alpha } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { ScalePressable } from '../../../ui/primitives'
import { Text } from '../../../ui/typography/text'

export function Details({
  item,
  onSelectTag,
}: {
  item: CatalogComponent
  onSelectTag: (tag: string) => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = benchCopy[locale].popup
  const catalog = catalogCopy[locale]
  const facts = [
    { label: m.author, value: `@${item.author}` },
    { label: m.category, value: catalog.categories[item.category] },
  ]
  return (
    <View
      style={[
        styles.footer,
        { borderTopColor: palette.border, backgroundColor: alpha(palette.muted, 0.15) },
      ]}
    >
      <View style={styles.text}>
        <Text style={[styles.title, { color: palette.foreground }]}>{m.details}</Text>
        <Text style={[styles.body, { color: alpha(palette.foreground, 0.9) }]}>
          {componentText(item, locale).description}
        </Text>
        <View style={styles.facts}>
          {facts.map((fact) => (
            <View key={fact.label} style={styles.fact}>
              <Text style={[styles.factLabel, { color: palette.mutedForeground }]}>
                {fact.label}
              </Text>
              <Text style={[styles.factValue, { color: palette.foreground }]}>{fact.value}</Text>
            </View>
          ))}
        </View>
      </View>
      <View style={styles.tags}>
        {item.tags.map((tag) => (
          <ScalePressable
            key={tag}
            onPress={() => onSelectTag(tag.toLowerCase())}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel={catalog.filterByTag(tag)}
            style={[
              styles.tag,
              {
                borderColor: alpha(palette.border, 0.7),
                backgroundColor: alpha(palette.background, 0.7),
              },
            ]}
          >
            <Text style={[styles.tagText, { color: palette.mutedForeground }]}>#{tag}</Text>
          </ScalePressable>
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  footer: { gap: 16, borderTopWidth: 1, paddingHorizontal: 20, paddingVertical: 16 },
  text: { gap: 6 },
  title: { fontSize: 14, lineHeight: 20, fontWeight: '600' },
  body: { fontSize: 14, lineHeight: 24 },
  facts: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 24, rowGap: 8, marginTop: 2 },
  fact: { gap: 2 },
  factLabel: { fontSize: 12, lineHeight: 16 },
  factValue: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: {
    minHeight: 28,
    justifyContent: 'center',
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 10,
  },
  tagText: { fontSize: 12, lineHeight: 16 },
})
