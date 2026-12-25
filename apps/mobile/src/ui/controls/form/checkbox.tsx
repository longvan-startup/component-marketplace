/** Round checkbox with its label as one tap target. */
import { Pressable, StyleSheet, View } from 'react-native'

import { useTheme } from '../../../theme/theme-context'
import { LuvaIcon } from '../../icons'
import { Text } from '../../typography/text'

export function Checkbox({
  label,
  checked,
  error,
  onChange,
}: {
  label: string
  checked: boolean
  error?: string
  onChange: (next: boolean) => void
}) {
  const { palette } = useTheme()
  const edge = error ? palette.danger : checked ? palette.primary : palette.border
  return (
    <View>
      <Pressable
        onPress={() => onChange(!checked)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        accessibilityLabel={label}
        style={styles.row}
      >
        <View
          style={[
            styles.box,
            { borderColor: edge, backgroundColor: checked ? palette.primary : palette.surface },
          ]}
        >
          {checked ? <LuvaIcon name="check" color={palette.primaryForeground} size={12} /> : null}
        </View>
        <Text style={[styles.label, { color: palette.foreground }]}>{label}</Text>
      </Pressable>
      {error ? (
        <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>
          {error}
        </Text>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  row: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 12 },
  box: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { flex: 1, fontSize: 14, lineHeight: 20 },
  error: { fontSize: 12, lineHeight: 16 },
})
