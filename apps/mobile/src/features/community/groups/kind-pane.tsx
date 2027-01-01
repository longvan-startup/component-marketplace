/** One kind of component as a group: its components with their pictures, joined ones first. */
import type { CatalogCategory, CatalogComponent } from '@marketplace/shared'
import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Animated, { type SharedValue } from 'react-native-reanimated'

import { communityHubCopy } from '../../../i18n/community/hub'
import { useLocale } from '../../../i18n/locale-context'
import { useChromeScroll } from '../../../shell/chrome-context'
import { useTheme } from '../../../theme/theme-context'
import { LAYOUT } from '../../../theme/tokens'
import { Text } from '../../../ui/typography/text'
import { useKeyboardHeight } from '../../../ui/use-keyboard-height'
import { HubHead } from '../hub/hub-head'
import { JoinButton } from '../parts/actions'
import { PosterThumb } from '../parts/poster-thumb'
import { TextBox } from '../parts/text-box'
import { useCommunity } from '../state/community-context'
import type { Hub } from '../state/use-hub'

/** Give it a `key` per kind: the order is set when the kind opens, so a row does not jump
 *  away from the finger that just joined it. */
export function KindPane({
  hub,
  kind,
  items,
  topInset,
  scrollY,
}: {
  hub: Hub
  kind: CatalogCategory
  items: readonly CatalogComponent[]
  topInset: number
  scrollY: SharedValue<number>
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityHubCopy[locale]
  const { joined, toggleJoin } = useCommunity()
  const keyboard = useKeyboardHeight()
  const scroll = useChromeScroll(scrollY)
  const [query, setQuery] = useState('')
  const [ordered] = useState(() =>
    items
      .filter((item) => item.category === kind)
      .sort((a, b) => Number(joined.includes(b.slug)) - Number(joined.includes(a.slug))),
  )
  const needle = query.trim().toLowerCase()
  const visible = ordered.filter((item) =>
    [item.name, item.slug, item.summary].some((text) => text.toLowerCase().includes(needle)),
  )
  return (
    <Animated.ScrollView
      {...scroll}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        paddingHorizontal: 16,
        paddingTop: topInset + 8,
        paddingBottom: Math.max(LAYOUT.tabBarClearance, keyboard),
      }}
    >
      <HubHead hub={hub} />
      <View style={styles.search}>
        <TextBox
          search
          height={44}
          label={m.searchComponents}
          placeholder={m.searchComponents}
          value={query}
          onChangeText={setQuery}
        />
      </View>
      {visible.length === 0 ? (
        <Text style={[styles.none, { color: palette.mutedForeground }]}>{m.noComponents}</Text>
      ) : (
        visible.map((item) => (
          <Pressable
            key={item.slug}
            onPress={() => hub.openGroup(item.slug)}
            accessibilityRole="button"
            accessibilityLabel={item.name}
            style={styles.row}
          >
            <PosterThumb item={item} width={112} height={70} />
            <View style={styles.words}>
              <View style={styles.title}>
                <Text numberOfLines={1} style={[styles.name, { color: palette.foreground }]}>
                  {item.name}
                </Text>
                {item.accessTier === 'pro' ? (
                  <Text style={[styles.pro, { color: palette.primary }]}>Pro</Text>
                ) : null}
              </View>
              <JoinButton
                plain
                joined={joined.includes(item.slug)}
                onPress={() => toggleJoin(item.slug)}
              />
            </View>
          </Pressable>
        ))
      )}
    </Animated.ScrollView>
  )
}

const styles = StyleSheet.create({
  search: { paddingTop: 8, paddingBottom: 8 },
  none: { paddingVertical: 48, textAlign: 'center', fontSize: 14, lineHeight: 20 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 8 },
  words: { flex: 1, alignItems: 'flex-start' },
  title: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { flexShrink: 1, fontSize: 16, lineHeight: 24, fontWeight: '500' },
  pro: { fontSize: 13, lineHeight: 20 },
})
