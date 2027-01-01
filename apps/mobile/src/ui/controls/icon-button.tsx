/** A bare icon the size of a finger. The dot says that something behind it is switched on. */
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { useTheme } from '../../theme/theme-context'
import { ScalePressable } from '../primitives'

export function IconButton({
  label,
  dot = false,
  selected,
  onPress,
  children,
}: {
  label: string
  dot?: boolean
  selected?: boolean
  onPress: () => void
  children: ReactNode
}) {
  const { palette } = useTheme()
  return (
    <ScalePressable
      onPress={onPress}
      scaleTo={0.92}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      style={styles.button}
    >
      {children}
      {dot ? <View style={[styles.dot, { backgroundColor: palette.primary }]} /> : null}
    </ScalePressable>
  )
}

const styles = StyleSheet.create({
  button: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', right: 11, top: 12, width: 7, height: 7, borderRadius: 4 },
})
