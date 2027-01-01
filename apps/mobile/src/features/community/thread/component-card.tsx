/** The component a post is about: its picture and name, the whole card opens it. */
import type { CatalogComponent } from '@marketplace/shared'
import { Pressable, StyleSheet, View } from 'react-native'

import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { useNav } from '../../../shell/nav/nav-context'
import { useTheme } from '../../../theme/theme-context'
import { Text } from '../../../ui/typography/text'
import { groupName } from '../parts/group-name'
import { PosterThumb } from '../parts/poster-thumb'

export function ComponentCard({
  slug,
  items,
}: {
  slug: string
  items: readonly CatalogComponent[]
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const nav = useNav()
  const item = items.find((entry) => entry.slug === slug)
  return (
    <Pressable
      onPress={() => nav.openComponent(slug)}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.card,
        { borderColor: palette.border },
        pressed && { backgroundColor: palette.muted },
      ]}
    >
      {item ? <PosterThumb item={item} width={124} height={78} /> : null}
      <View style={styles.words}>
        <Text numberOfLines={1} style={[styles.name, { color: palette.foreground }]}>
          {groupName(slug, items)}
        </Text>
        <Text style={[styles.open, { color: palette.primary }]}>
          {communityCopy[locale].openComponent}
        </Text>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginTop: 20,
    borderRadius: 16,
    borderWidth: 1,
    padding: 10,
  },
  words: { flex: 1, gap: 4 },
  name: { fontSize: 16, lineHeight: 24, fontWeight: '500' },
  open: { fontSize: 14, lineHeight: 20, fontWeight: '500' },
})
