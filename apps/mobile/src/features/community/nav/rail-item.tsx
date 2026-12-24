/** One round button of the group rail. It turns from a disc into a rounded square when active. */
import { type ReactNode, useEffect } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Animated, {
  Easing,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'

import { alpha, BLACK, WHITE } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { usePop } from '../parts/pop'

/** CSS transition default curve. */
const EASE = Easing.bezier(0.4, 0, 0.2, 1)
const MORPH = { duration: 200, easing: EASE }

export interface RailLook {
  fill: string
  edge: string
}

export function RailItem({
  label,
  active,
  idle,
  on,
  dashed = false,
  onPress,
  children,
}: {
  label: string
  active: boolean
  idle: RailLook
  on: RailLook
  dashed?: boolean
  onPress: () => void
  children: ReactNode
}) {
  const { palette } = useTheme()
  const shape = useSharedValue(active ? 1 : 0)
  const { pop, popStyle } = usePop(0.95, 200, 1)
  useEffect(() => {
    shape.value = withTiming(active ? 1 : 0, MORPH)
  }, [active, shape])

  const bar = useAnimatedStyle(() => ({ height: 32 * shape.value, opacity: shape.value }))
  const { fill: idleFill, edge: idleEdge } = idle
  const { fill: onFill, edge: onEdge } = on
  const morph = useAnimatedStyle(() => ({
    borderRadius: 22 - 7 * shape.value,
    backgroundColor: interpolateColor(shape.value, [0, 1], [idleFill, onFill]),
    borderColor: interpolateColor(shape.value, [0, 1], [idleEdge, onEdge]),
  }))
  return (
    <View style={styles.row}>
      <Animated.View style={[styles.bar, { backgroundColor: palette.primary }, bar]} />
      <Pressable
        onPress={() => {
          pop()
          onPress()
        }}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ selected: active }}
      >
        <Animated.View style={popStyle}>
          <Animated.View
            style={[
              styles.disc,
              dashed && styles.dashed,
              active && {
                boxShadow: `0 8px 18px -8px ${alpha(BLACK, 0.45)}, inset 0 1px 0 ${alpha(WHITE, 0.28)}`,
              },
              morph,
            ]}
          >
            {children}
          </Animated.View>
        </Animated.View>
      </Pressable>
    </View>
  )
}

export function RailRule() {
  const { palette } = useTheme()
  return <View style={[styles.rule, { backgroundColor: alpha(palette.border, 0.85) }]} />
}

const styles = StyleSheet.create({
  row: { width: '100%', alignItems: 'center', justifyContent: 'center' },
  bar: {
    position: 'absolute',
    left: 0,
    width: 3.5,
    borderTopRightRadius: 999,
    borderBottomRightRadius: 999,
  },
  disc: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  dashed: { borderStyle: 'dashed' },
  rule: { width: 32, height: 1, borderRadius: 1 },
})
