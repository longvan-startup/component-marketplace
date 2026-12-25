/** The small spring a pill plays when it is tapped. */
import { useCallback } from 'react'
import {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'

export function usePop(from: number, ms: number, overshoot: number) {
  const reduced = useReducedMotion()
  const scale = useSharedValue(1)
  const pop = useCallback(() => {
    if (reduced) return
    scale.value = from
    scale.value = withTiming(1, { duration: ms, easing: Easing.out(Easing.back(overshoot)) })
  }, [scale, from, ms, overshoot, reduced])
  const popStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }))
  return { pop, popStyle }
}
