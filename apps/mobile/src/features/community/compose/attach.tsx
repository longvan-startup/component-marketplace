/** The component a post is about: its picture once chosen, a searchable list before that. */
import type { CatalogComponent } from '@marketplace/shared'
import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'

import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { useTheme } from '../../../theme/theme-context'
import { IconButton } from '../../../ui/controls/icon-button'
import { Text } from '../../../ui/typography/text'
import { ComponentPoster } from '../../catalog/posters/component-poster'
import { HubIcon } from '../parts/hub-icon'
import { TextBox } from '../parts/text-box'

/** Enough to choose from; typing finds the rest. */
const LISTED = 6

export function AttachedComponent({
  item,
  onRemove,
}: {
  item: CatalogComponent
  onRemove: () => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  return (
    <View style={[styles.attached, { borderColor: palette.border }]}>
      <View style={styles.picture}>
        <ComponentPoster item={item} inset="flush" />
      </View>
      <Text numberOfLines={1} style={[styles.name, { color: palette.foreground }]}>
        {item.name}
      </Text>
      <IconButton label={communityCopy[locale].composer.detach(item.name)} onPress={onRemove}>
        <HubIcon name="close" color={palette.mutedForeground} size={16} />
      </IconButton>
    </View>
  )
}

export function ComponentList({
  items,
  onPick,
}: {
  items: readonly CatalogComponent[]
  onPick: (slug: string) => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityCopy[locale].hub
  const [query, setQuery] = useState('')
  const needle = query.trim().toLowerCase()
  const matches = items
    .filter((item) => item.name.toLowerCase().includes(needle) || item.slug.includes(needle))
    .slice(0, LISTED)
  return (
    <View>
      <TextBox
        search
        height={44}
        label={m.searchComponents}
        placeholder={m.searchComponents}
        value={query}
        onChangeText={setQuery}
      />
      {matches.map((item) => (
        <Pressable
          key={item.slug}
          onPress={() => onPick(item.slug)}
          accessibilityRole="button"
          style={styles.option}
        >
          <Text numberOfLines={1} style={[styles.optionText, { color: palette.foreground }]}>
            {item.name}
          </Text>
        </Pressable>
      ))}
      {matches.length === 0 ? (
        <Text style={[styles.none, { color: palette.mutedForeground }]}>{m.noComponents}</Text>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  attached: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 14,
    borderWidth: 1,
    padding: 8,
  },
  picture: { width: 88, height: 52, overflow: 'hidden', borderRadius: 8 },
  name: { flex: 1, fontSize: 15, lineHeight: 22, fontWeight: '500' },
  option: { minHeight: 44, justifyContent: 'center' },
  optionText: { fontSize: 15, lineHeight: 22 },
  none: { paddingVertical: 20, fontSize: 14, lineHeight: 20 },
})
