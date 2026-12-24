/** Result line of a form: neutral, success or error. */
import { StyleSheet, View } from 'react-native'

import { alpha } from '../../theme/scale'
import { useTheme } from '../../theme/theme-context'
import { Text } from '../typography/text'

export function StatusBanner({
  variant,
  children,
}: {
  variant: 'info' | 'success' | 'error'
  children: string
}) {
  const { palette } = useTheme()
  const look = {
    info: { fill: palette.muted, edge: palette.muted, ink: palette.mutedForeground },
    success: { fill: alpha(palette.accent, 0.15), edge: palette.accent, ink: palette.foreground },
    error: { fill: alpha(palette.danger, 0.1), edge: palette.danger, ink: palette.danger },
  }[variant]
  return (
    <View
      accessibilityRole={variant === 'error' ? 'alert' : undefined}
      accessibilityLiveRegion="polite"
      style={[styles.banner, { backgroundColor: look.fill, borderColor: look.edge }]}
    >
      <Text style={[styles.text, { color: look.ink }]}>{children}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  banner: { borderRadius: 16, borderWidth: 1, paddingHorizontal: 16, paddingVertical: 12 },
  text: { fontSize: 14, lineHeight: 20 },
})
