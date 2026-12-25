/** Small labels: a bordered chip, the tier or role mark, and a group's letters. */
import { StyleSheet, View } from 'react-native'

import { alpha } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { MONO } from '../../../ui/typography/fonts'
import { Text } from '../../../ui/typography/text'

export function Tag({ label, tone, ink }: { label: string; tone?: string; ink?: string }) {
  const { palette } = useTheme()
  return (
    <View
      style={[
        styles.tag,
        tone
          ? { borderColor: alpha(tone, 0.35), backgroundColor: alpha(tone, 0.12) }
          : {
              borderColor: alpha(palette.border, 0.8),
              backgroundColor: alpha(palette.muted, 0.6),
            },
      ]}
    >
      <Text style={[styles.tagText, { color: ink ?? palette.mutedForeground }]}>{label}</Text>
    </View>
  )
}

export function RoleMark({ label }: { label: string }) {
  const { palette } = useTheme()
  return (
    <View style={[styles.mark, { backgroundColor: alpha(palette.primary, 0.14) }]}>
      <Text style={[styles.markText, { color: palette.primary }]}>{label}</Text>
    </View>
  )
}

export function GroupTile({ letters, accent = false }: { letters: string; accent?: boolean }) {
  const { palette } = useTheme()
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.tile,
        accent
          ? {
              borderColor: alpha(palette.primary, 0.35),
              backgroundColor: alpha(palette.primary, 0.14),
            }
          : { borderColor: alpha(palette.border, 0.8), backgroundColor: palette.muted },
      ]}
    >
      <Text style={[styles.tileText, { color: accent ? palette.primary : palette.foreground }]}>
        {letters}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  tag: { borderRadius: 6, borderWidth: 1, paddingHorizontal: 8, paddingVertical: 2 },
  tagText: { fontSize: 10.5, lineHeight: 14, fontWeight: '500' },
  mark: { borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 },
  markText: {
    fontFamily: MONO,
    fontSize: 9.5,
    lineHeight: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  tile: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    borderWidth: 1,
  },
  tileText: { fontFamily: MONO, fontSize: 9.5, lineHeight: 14, fontWeight: '700' },
})
