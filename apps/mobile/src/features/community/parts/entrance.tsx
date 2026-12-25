/** A row or section that rises in when it mounts, `order` steps after the first. */
import { type ReactNode, useEffect } from 'react'
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated'

import { quartOut } from '../../../effects/timeline'

export function Entrance({
  order,
  ms = 340,
  stagger = 45,
  children,
}: {
  order: number
  ms?: number
  stagger?: number
  children: ReactNode
}) {
  const reduced = useReducedMotion()
  const shown = useSharedValue(reduced ? 1 : 0)
  useEffect(() => {
    shown.value = withDelay(order * stagger, withTiming(1, { duration: ms, easing: quartOut }))
  }, [shown, order, stagger, ms])
  const style = useAnimatedStyle(() => ({
    opacity: shown.value,
    transform: [{ translateY: 14 * (1 - shown.value) }, { scale: 0.985 + 0.015 * shown.value }],
  }))
  return <Animated.View style={style}>{children}</Animated.View>
}
