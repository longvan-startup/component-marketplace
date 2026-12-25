/** Dashed box shown instead of the cards: loading, unavailable or no match. */
import { StyleSheet, View } from 'react-native'

import { useTheme } from '../../../theme/theme-context'
import { ScalePressable } from '../../../ui/primitives'
import { Text } from '../../../ui/typography/text'

export function CatalogNotice({
  message,
  action,
  onAction,
}: {
  message: string
  action?: string
  onAction?: () => void
}) {
  const { palette } = useTheme()
  return (
    <View
      accessibilityLiveRegion="polite"
      style={[styles.box, { backgroundColor: palette.surface, borderColor: palette.border }]}
    >
      <Text style={[styles.message, { color: palette.mutedForeground }]}>{message}</Text>
      {action && onAction ? (
        <ScalePressable
          onPress={onAction}
          hitSlop={8}
          accessibilityRole="button"
          style={[styles.button, { backgroundColor: palette.muted, borderColor: palette.border }]}
        >
          <Text style={[styles.buttonText, { color: palette.foreground }]}>{action}</Text>
        </ScalePressable>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    gap: 16,
    borderRadius: 24,
    borderWidth: 1,
    borderStyle: 'dashed',
    padding: 40,
  },
  message: { fontSize: 14, lineHeight: 20, textAlign: 'center' },
  button: {
    height: 32,
    justifyContent: 'center',
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 16,
  },
  buttonText: { fontSize: 14, lineHeight: 20, fontWeight: '500' },
})
