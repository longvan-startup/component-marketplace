/** One line of the component drop-down. */
import type { CatalogComponent } from '@marketplace/shared'
import { Pressable, StyleSheet } from 'react-native'
import { alpha } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { MONO } from '../../../ui/typography/fonts'
import { Text } from '../../../ui/typography/text'
import { slugInitials } from '../parts/format'
import { GroupTile } from '../parts/tag'

export function Option({
  item,
  label,
  active,
  onPress,
}: {
  item?: CatalogComponent
  label: string
  active: boolean
  onPress: () => void
}) {
  const { palette } = useTheme()
  const ink = active ? palette.primary : item ? palette.foreground : palette.mutedForeground
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="menuitem"
      accessibilityState={{ selected: active }}
      style={({ pressed }) => [
        styles.option,
        active
          ? { backgroundColor: alpha(palette.primary, 0.14) }
          : pressed && { backgroundColor: alpha(palette.muted, 0.75) },
      ]}
    >
      {item ? <GroupTile letters={slugInitials(item.slug)} /> : null}
      <Text numberOfLines={1} style={[styles.name, { color: ink }]}>
        {label}
      </Text>
      {item ? (
        <Text style={[styles.slug, { color: palette.mutedForeground }]}>c/{item.slug}</Text>
      ) : null}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  name: { flex: 1, fontSize: 12, lineHeight: 16, fontWeight: '500' },
  slug: { fontFamily: MONO, fontSize: 11, lineHeight: 16 },
})
