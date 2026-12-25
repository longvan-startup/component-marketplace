/** Small status pill: the tone colour on a 12% tint of itself. */
import { StyleSheet, View } from 'react-native'

import { alpha } from '../../theme/scale'
import { useTheme } from '../../theme/theme-context'
import { Text } from '../typography/text'

export function Badge({
  label,
  tone = 'neutral',
}: {
  label: string
  tone?: 'neutral' | 'success' | 'accent' | 'danger'
}) {
  const { palette } = useTheme()
  const ink = {
    neutral: palette.mutedForeground,
    success: palette.accent,
    accent: palette.primary,
    danger: palette.danger,
  }[tone]
  const fill = tone === 'neutral' ? palette.muted : alpha(ink, 0.12)
  return (
    <View style={[styles.badge, { backgroundColor: fill }]}>
      <Text style={[styles.text, { color: ink }]}>{label}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  badge: { height: 24, justifyContent: 'center', borderRadius: 999, paddingHorizontal: 10 },
  text: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
})
