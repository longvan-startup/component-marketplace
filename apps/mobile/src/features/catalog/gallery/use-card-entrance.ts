/** How a gallery card comes in. */
import { useEffect, useRef } from 'react'
import {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated'

const POWER3_OUT = Easing.out(Easing.poly(4))

/** First arrival rises 14px; a filter change slides in from its own side. */
export function useCardEntrance(
  index: number,
  filterKey: string,
  direction: number,
  animate: boolean,
) {
  const reduced = useReducedMotion()
  const first = useRef(true)
  const start = animate && !reduced ? 0 : 1
  const p = useSharedValue(start)
  const pose = useSharedValue({ x: 0, y: 14, scale: 1 })
  // biome-ignore lint/correctness/useExhaustiveDependencies: replays when the filters change
  useEffect(() => {
    const arriving = first.current
    first.current = false
    if (reduced || (arriving && !animate)) return
    if (!arriving) pose.value = { x: direction * 14, y: 8, scale: 0.97 }
    p.value = 0
    p.value = withDelay(
      index * (arriving ? 32 : 30),
      withTiming(1, { duration: arriving ? 340 : 280, easing: POWER3_OUT }),
    )
  }, [filterKey])
  return useAnimatedStyle(() => {
    const rest = 1 - p.value
    return {
      opacity: p.value,
      transform: [
        { translateX: pose.value.x * rest },
        { translateY: pose.value.y * rest },
        { scale: 1 - (1 - pose.value.scale) * rest },
      ],
    }
  })
}
