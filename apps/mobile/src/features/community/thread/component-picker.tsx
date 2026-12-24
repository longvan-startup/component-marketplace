/** Searchable drop-down that links a thread to a component. */
import type { CatalogComponent } from '@marketplace/shared'
import { useState } from 'react'
import { Pressable, ScrollView, StyleSheet, View } from 'react-native'
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated'
import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { alpha, BLACK } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { Text } from '../../../ui/typography/text'
import { slugInitials } from '../parts/format'
import { HubIcon } from '../parts/hub-icon'
import { GroupTile } from '../parts/tag'
import { TextBox } from '../parts/text-box'
import { Option } from './component-option'

export function ComponentPicker({
  items,
  value,
  onChange,
}: {
  items: readonly CatalogComponent[]
  value: string
  onChange: (slug: string) => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityCopy[locale]
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const turn = useAnimatedStyle(() => ({
    transform: [{ rotate: withTiming(open ? '180deg' : '0deg', { duration: 150 }) }],
  }))
  const selected = items.find((item) => item.slug === value)
  const needle = query.trim().toLowerCase()
  const matches = items.filter((item) =>
    [item.name, item.slug].some((text) => text.toLowerCase().includes(needle)),
  )
  const pick = (slug: string) => {
    onChange(slug)
    setOpen(false)
    setQuery('')
  }
  const edge = { borderColor: alpha(palette.border, 0.8), backgroundColor: palette.surface }
  return (
    <View style={styles.picker}>
      <View style={styles.row}>
        <Pressable
          onPress={() => setOpen(!open)}
          accessibilityRole="combobox"
          accessibilityLabel={m.composer.componentLabel}
          accessibilityState={{ expanded: open }}
          style={[styles.trigger, edge, open && { borderColor: alpha(palette.primary, 0.6) }]}
        >
          {selected ? <GroupTile accent letters={slugInitials(selected.slug)} /> : null}
          <Text
            numberOfLines={1}
            style={[
              styles.current,
              selected
                ? [styles.chosen, { color: palette.foreground }]
                : { color: palette.mutedForeground },
            ]}
          >
            {selected?.name ?? m.composer.componentNone}
          </Text>
          <Animated.View style={turn}>
            <HubIcon name="chevron-down" color={palette.mutedForeground} size={14} />
          </Animated.View>
        </Pressable>
        {selected ? (
          <Pressable
            onPress={() => pick('')}
            accessibilityRole="button"
            accessibilityLabel={m.clearFilter}
            style={[styles.clear, edge]}
          >
            <HubIcon name="close" color={palette.mutedForeground} size={15} />
          </Pressable>
        ) : null}
      </View>
      {open ? (
        <View
          accessibilityRole="menu"
          style={[styles.menu, edge, { boxShadow: `0 20px 25px -5px ${alpha(BLACK, 0.1)}` }]}
        >
          <View style={[styles.search, { borderBottomColor: alpha(palette.border, 0.75) }]}>
            <TextBox
              search
              autoFocus
              ring={false}
              height={36}
              radius={8}
              fontSize={12}
              fill={palette.background}
              label={m.hub.exploreSearch}
              placeholder={m.hub.exploreSearch}
              value={query}
              onChangeText={setQuery}
            />
          </View>
          <ScrollView
            nestedScrollEnabled
            keyboardShouldPersistTaps="handled"
            style={styles.scroll}
            contentContainerStyle={styles.options}
          >
            <Option label={m.composer.componentNone} active={!value} onPress={() => pick('')} />
            {matches.map((item) => (
              <Option
                key={item.slug}
                item={item}
                label={item.name}
                active={item.slug === value}
                onPress={() => pick(item.slug)}
              />
            ))}
            {matches.length === 0 ? (
              <Text style={[styles.none, { color: palette.mutedForeground }]}>{m.emptyTitle}</Text>
            ) : null}
          </ScrollView>
        </View>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  picker: { zIndex: 10 },
  row: { flexDirection: 'row', gap: 6 },
  trigger: {
    flex: 1,
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
  },
  current: { flex: 1, fontSize: 14, lineHeight: 20, fontWeight: '400' },
  chosen: { fontWeight: '500' },
  clear: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 1,
  },
  /* over the fields below, like a popover */
  menu: { position: 'absolute', left: 0, right: 0, top: 50, borderRadius: 16, borderWidth: 1 },
  search: { borderBottomWidth: 1, padding: 8 },
  scroll: { maxHeight: 240 },
  options: { padding: 6 },
  none: { padding: 16, textAlign: 'center', fontSize: 12, lineHeight: 16 },
})
