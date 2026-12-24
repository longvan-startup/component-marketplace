/** Panel over the whole screen, on the left or right edge. */
import type { ReactNode } from 'react'
import { Modal, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { alpha, BLACK } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'

const WIDTHS = { left: [336, 0.92], right: [288, 0.86] } as const

export function SideSheet({
  side,
  closeLabel,
  onClose,
  children,
}: {
  side: 'left' | 'right'
  closeLabel: string
  onClose: () => void
  children: ReactNode
}) {
  const { palette } = useTheme()
  const { width } = useWindowDimensions()
  const insets = useSafeAreaInsets()
  const [most, share] = WIDTHS[side]
  return (
    <Modal transparent statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
      <View style={[styles.fill, side === 'right' && styles.right]}>
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={closeLabel}
          style={[StyleSheet.absoluteFill, { backgroundColor: alpha(BLACK, 0.6) }]}
        />
        <View
          accessibilityViewIsModal
          style={[
            side === 'left' ? styles.leftEdge : styles.rightEdge,
            {
              width: Math.min(most, width * share),
              paddingTop: insets.top,
              paddingBottom: insets.bottom,
              borderColor: palette.border,
              backgroundColor: palette.background,
              boxShadow: `0 25px 50px -12px ${alpha(BLACK, 0.25)}`,
            },
          ]}
        >
          {children}
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  fill: { flex: 1, flexDirection: 'row' },
  right: { justifyContent: 'flex-end' },
  leftEdge: { borderRightWidth: 1 },
  rightEdge: { borderLeftWidth: 1 },
})
