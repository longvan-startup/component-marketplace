/** Selectable pill, filled with the primary colour while selected. */
import { StyleSheet } from 'react-native'

import { useTheme } from '../../theme/theme-context'
import { ScalePressable } from '../primitives'
import { Text } from '../typography/text'

export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string
  selected: boolean
  onPress: () => void
}) {
  const { palette } = useTheme()
  return (
    <ScalePressable
      onPress={onPress}
      hitSlop={4}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? palette.primary : palette.muted,
          borderColor: selected ? palette.primary : palette.border,
        },
      ]}
    >
      <Text
        style={[styles.text, { color: selected ? palette.primaryForeground : palette.foreground }]}
      >
        {label}
      </Text>
    </ScalePressable>
  )
}

const styles = StyleSheet.create({
  chip: {
    height: 36,
    justifyContent: 'center',
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 14,
  },
  text: { fontSize: 14, lineHeight: 20 },
})
