/** Head of an account card: icon tile, title and a short note. */
import { StyleSheet, View } from 'react-native'

import { alpha } from '../../theme/scale'
import { useTheme } from '../../theme/theme-context'
import { StrokeIcon, type StrokeIconName } from '../../ui/stroke-icon'
import { Text } from '../../ui/typography/text'

export function SectionHeading({
  icon,
  title,
  note,
}: {
  icon: StrokeIconName
  title: string
  note: string
}) {
  const { palette } = useTheme()
  return (
    <View style={styles.head}>
      <View
        style={[
          styles.tile,
          {
            backgroundColor: alpha(palette.primary, 0.12),
            boxShadow: `0 0 0 1px ${alpha(palette.primary, 0.25)}`,
          },
        ]}
      >
        <StrokeIcon name={icon} color={palette.primary} />
      </View>
      <View style={styles.words}>
        <Text accessibilityRole="header" style={[styles.title, { color: palette.foreground }]}>
          {title}
        </Text>
        <Text style={[styles.note, { color: palette.mutedForeground }]}>{note}</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: 16 },
  tile: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  words: { flex: 1, gap: 4 },
  title: { fontSize: 18, lineHeight: 28, fontWeight: '600', letterSpacing: -0.45 },
  note: { fontSize: 14, lineHeight: 20 },
})
