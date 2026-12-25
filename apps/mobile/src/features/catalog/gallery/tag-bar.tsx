/** Sideways row of tag chips. Tapping the active tag clears it. */
import { ScrollView, StyleSheet } from 'react-native'

import type { TagEntry } from '../../../data/catalog/catalog-view'
import { catalogCopy } from '../../../i18n/catalog/catalog'
import { useLocale } from '../../../i18n/locale-context'
import { alpha } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { ScalePressable } from '../../../ui/primitives'
import { MONO } from '../../../ui/typography/fonts'
import { Text } from '../../../ui/typography/text'

export function TagBar({
  tags,
  active,
  onSelect,
}: {
  tags: readonly TagEntry[]
  active: string | null
  onSelect: (tag: string | null) => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = catalogCopy[locale]
  const current = active?.trim().toLowerCase() ?? null
  const known = !current || tags.some((entry) => entry.tag === current)
  const shown = known ? tags : [{ tag: current, count: 0 }, ...tags]
  if (shown.length === 0) return null

  const idle = { backgroundColor: palette.surface, borderColor: alpha(palette.border, 0.8) }
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityLabel={m.tagLabel}
      contentContainerStyle={styles.row}
    >
      <ScalePressable
        onPress={() => onSelect(null)}
        hitSlop={4}
        accessibilityRole="button"
        accessibilityState={{ selected: !current }}
        style={[
          styles.chip,
          current ? idle : { backgroundColor: palette.foreground, borderColor: palette.foreground },
        ]}
      >
        <Text
          style={[styles.all, { color: current ? palette.mutedForeground : palette.background }]}
        >
          {m.allTags}
        </Text>
      </ScalePressable>
      {shown.map(({ tag, count }) => {
        const selected = tag === current
        const ink = selected ? palette.primaryForeground : palette.mutedForeground
        return (
          <ScalePressable
            key={tag}
            onPress={() => onSelect(selected ? null : tag)}
            hitSlop={4}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={selected ? m.clearTag : m.filterByTag(tag)}
            style={[
              styles.chip,
              selected ? { backgroundColor: palette.primary, borderColor: palette.primary } : idle,
            ]}
          >
            <Text style={[styles.tag, { color: ink }]}>#{tag}</Text>
            {count > 0 ? (
              <Text style={[styles.count, { color: alpha(ink, selected ? 0.8 : 0.7) }]}>
                {count}
              </Text>
            ) : null}
          </ScalePressable>
        )
      })}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  row: { gap: 6, paddingBottom: 4 },
  chip: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
  },
  all: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
  tag: { fontFamily: MONO, fontSize: 12, lineHeight: 16 },
  count: { fontFamily: MONO, fontSize: 10.5, lineHeight: 14 },
})
