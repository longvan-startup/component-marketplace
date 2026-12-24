/** Grey block shown while content loads; it breathes like the web's animate-pulse. */
import { useEffect } from 'react'
import { type StyleProp, StyleSheet, type ViewStyle } from 'react-native'
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated'

import { useTheme } from '../../theme/theme-context'

const HALF_MS = 1000
const EASE = Easing.bezier(0.4, 0, 0.6, 1)

export function Skeleton({ style }: { style?: StyleProp<ViewStyle> }) {
  const { palette } = useTheme()
  const reduced = useReducedMotion()
  const pulse = useSharedValue(1)
  useEffect(() => {
    if (reduced) return
    pulse.value = withRepeat(withTiming(0.5, { duration: HALF_MS, easing: EASE }), -1, true)
    return () => cancelAnimation(pulse)
  }, [pulse, reduced])
  const breathing = useAnimatedStyle(() => ({ opacity: pulse.value }))
  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.block, { backgroundColor: palette.muted }, style, breathing]}
    />
  )
}

const styles = StyleSheet.create({ block: { borderRadius: 6 } })
