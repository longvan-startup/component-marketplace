/** Finds component groups to join: search, category filter and a compact list. */
import type { CatalogCategory, CatalogComponent } from '@marketplace/shared'
import { useState } from 'react'
import { Pressable, ScrollView, StyleSheet, View } from 'react-native'

import { componentText } from '../../../data/web-copy/demo'
import { catalogCopy } from '../../../i18n/catalog/catalog'
import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { alpha } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { LAYOUT } from '../../../theme/tokens'
import { ScalePressable } from '../../../ui/primitives'
import { Text } from '../../../ui/typography/text'
import { useKeyboardHeight } from '../../../ui/use-keyboard-height'
import { TextBox } from '../parts/text-box'
import { useCommunity } from '../state/community-context'
import { GroupRow } from './group-row'

const FIRST = 6
const STEP = 8
const CATEGORIES = ['all', 'animation', 'react-component', 'tool'] as const

export function ExplorePane({
  items,
  onOpen,
}: {
  items: readonly CatalogComponent[]
  onOpen: (slug: string) => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityCopy[locale]
  const { joined, toggleJoin } = useCommunity()
  const keyboard = useKeyboardHeight()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<CatalogCategory | 'all'>('all')
  const [limit, setLimit] = useState(FIRST)

  const inCategory = (id: CatalogCategory | 'all') =>
    id === 'all' ? items : items.filter((item) => item.category === id)
  const needle = query.trim().toLowerCase()
  const matches = inCategory(category).filter((item) =>
    [item.name, item.slug, item.summary].some((text) => text.toLowerCase().includes(needle)),
  )
  const visible = needle ? matches : matches.slice(0, limit)
  const remaining = matches.length - visible.length
  const edge = { borderColor: alpha(palette.border, 0.8), backgroundColor: palette.surface }
  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[
        styles.page,
        { paddingBottom: Math.max(LAYOUT.tabBarClearance, keyboard) },
      ]}
    >
      <View style={[styles.head, { borderBottomColor: alpha(palette.border, 0.75) }]}>
        <View>
          <Text accessibilityRole="header" style={[styles.title, { color: palette.foreground }]}>
            {m.hub.exploreTitle}
          </Text>
          <Text style={[styles.lead, { color: palette.mutedForeground }]}>
            {m.hub.exploreSubtitle}
          </Text>
        </View>
        <TextBox
          search
          height={36}
          radius={8}
          label={m.hub.exploreSearch}
          placeholder={m.hub.exploreSearch}
          value={query}
          onChangeText={setQuery}
        />
      </View>
      <View accessibilityRole="radiogroup" style={styles.chips}>
        {CATEGORIES.map((id) => {
          const on = category === id
          const name = id === 'all' ? m.allCategories : catalogCopy[locale].categories[id]
          return (
            <Pressable
              key={id}
              onPress={() => {
                setCategory(id)
                setLimit(FIRST)
              }}
              hitSlop={6}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              style={[
                styles.chip,
                on
                  ? {
                      borderColor: alpha(palette.primary, 0.5),
                      backgroundColor: alpha(palette.primary, 0.14),
                    }
                  : edge,
              ]}
            >
              <Text
                style={[styles.small, { color: on ? palette.primary : palette.mutedForeground }]}
              >
                {name} ({inCategory(id).length})
              </Text>
            </Pressable>
          )
        })}
      </View>
      {visible.length === 0 ? (
        <Text style={[styles.none, { color: palette.mutedForeground }]}>{m.emptyTitle}</Text>
      ) : (
        <View style={[styles.list, edge]}>
          {visible.map((item, index) => (
            <GroupRow
              key={item.slug}
              item={item}
              summary={componentText(item, locale).summary}
              divided={index > 0}
              joined={joined.includes(item.slug)}
              onOpen={() => onOpen(item.slug)}
              onToggleJoin={() => toggleJoin(item.slug)}
            />
          ))}
        </View>
      )}
      {remaining > 0 ? (
        <ScalePressable
          onPress={() => setLimit(limit + STEP)}
          hitSlop={6}
          accessibilityRole="button"
          style={[styles.more, edge]}
        >
          <Text style={[styles.small, { color: palette.foreground }]}>
            {m.hub.showMoreGroups(remaining)}
          </Text>
        </ScalePressable>
      ) : null}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  page: { gap: 16, paddingHorizontal: 16, paddingTop: 20 },
  head: { gap: 12, borderBottomWidth: 1, paddingBottom: 16 },
  title: { fontSize: 18, lineHeight: 28, fontWeight: '600', letterSpacing: -0.45 },
  lead: { marginTop: 2, fontSize: 14, lineHeight: 20 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  chip: { borderRadius: 999, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 4 },
  small: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
  none: { paddingVertical: 40, textAlign: 'center', fontSize: 14, lineHeight: 20 },
  list: { overflow: 'hidden', borderRadius: 12, borderWidth: 1 },
  more: {
    alignSelf: 'center',
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
})
