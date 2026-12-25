/** A component group in the explorer list. */
import type { CatalogComponent } from '@marketplace/shared'
import { Pressable, StyleSheet, View } from 'react-native'

import { alpha } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { MONO } from '../../../ui/typography/fonts'
import { Text } from '../../../ui/typography/text'
import { monogram } from '../parts/format'
import { JoinButton } from '../parts/pills'
import { RoleMark } from '../parts/tag'

export function GroupRow({
  item,
  summary,
  divided,
  joined,
  onOpen,
  onToggleJoin,
}: {
  item: CatalogComponent
  summary: string
  divided: boolean
  joined: boolean
  onOpen: () => void
  onToggleJoin: () => void
}) {
  const { palette } = useTheme()
  return (
    <View
      style={[
        styles.row,
        divided && { borderTopWidth: 1, borderTopColor: alpha(palette.border, 0.75) },
      ]}
    >
      <Pressable
        onPress={onOpen}
        accessibilityRole="button"
        accessibilityLabel={item.name}
        style={styles.open}
      >
        <View
          style={[
            styles.tile,
            { borderColor: alpha(palette.border, 0.8), backgroundColor: palette.muted },
          ]}
        >
          <Text style={[styles.letters, { color: palette.foreground }]}>{monogram(item.name)}</Text>
        </View>
        <View style={styles.text}>
          <View style={styles.name}>
            <Text numberOfLines={1} style={[styles.slug, { color: palette.foreground }]}>
              c/{item.slug}
            </Text>
            {item.accessTier ? <RoleMark label={item.accessTier} /> : null}
          </View>
          <Text numberOfLines={1} style={[styles.summary, { color: palette.mutedForeground }]}>
            {summary}
          </Text>
        </View>
      </Pressable>
      <JoinButton size="row" joined={joined} onPress={onToggleJoin} />
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  open: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  tile: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 1,
  },
  letters: { fontFamily: MONO, fontSize: 11, lineHeight: 16, fontWeight: '700' },
  text: { flex: 1 },
  name: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  slug: { flexShrink: 1, fontFamily: MONO, fontSize: 14, lineHeight: 20, fontWeight: '700' },
  summary: { fontSize: 12, lineHeight: 16 },
})
