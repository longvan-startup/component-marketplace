/** Bordered surface with the card radius, no shadow. */
import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { useTheme } from '../../theme/theme-context'
import { RADII } from '../../theme/tokens'

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { palette } = useTheme()
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: palette.surface, borderColor: palette.border },
        style,
      ]}
    >
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  card: { borderRadius: RADII.card, borderWidth: 1, padding: 20 },
})
