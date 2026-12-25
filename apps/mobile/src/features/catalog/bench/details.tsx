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
import { MONO } from '../../../ui/typography/fonts'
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
    { label: m.author, value: `@${item.author}`, mono: true },
    { label: m.category, value: catalog.categories[item.category], mono: false },
  ]
  return (
    <View
      style={[
        styles.footer,
        { borderTopColor: palette.border, backgroundColor: alpha(palette.muted, 0.15) },
      ]}
    >
      <View style={styles.text}>
        <Text style={[styles.title, { color: palette.mutedForeground }]}>
          {m.details.toUpperCase()}
        </Text>
        <Text style={[styles.body, { color: alpha(palette.foreground, 0.9) }]}>
          {componentText(item, locale).description}
        </Text>
        <View style={styles.facts}>
          {facts.map((fact) => (
            <View key={fact.label} style={styles.fact}>
              <Text style={[styles.factLabel, { color: palette.mutedForeground }]}>
                {fact.label.toUpperCase()}
              </Text>
              <Text
                style={[styles.factValue, fact.mono && styles.mono, { color: palette.foreground }]}
              >
                {fact.value}
              </Text>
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
  title: { fontSize: 12, lineHeight: 16, fontWeight: '600', letterSpacing: 0.6 },
  body: { fontSize: 14, lineHeight: 24 },
  facts: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 24, rowGap: 8, marginTop: 2 },
  fact: { gap: 2 },
  factLabel: { fontSize: 11, lineHeight: 15.7, letterSpacing: 0.55 },
  factValue: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
  mono: { fontFamily: MONO },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: {
    minHeight: 28,
    justifyContent: 'center',
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 10,
  },
  tagText: { fontFamily: MONO, fontSize: 12, lineHeight: 16 },
})
