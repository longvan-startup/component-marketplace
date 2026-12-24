import { useEffect } from 'react'
import {
  type SharedValue,
  useFrameCallback,
  useReducedMotion,
  useSharedValue,
} from 'react-native-reanimated'

/**
 * Seconds of motion time. It only advances while `active` is true, so loops
 * pause off screen and resume from where they stopped. Under reduced motion it
 * stays at 0.
 */
export function useClock(active: boolean): SharedValue<number> {
  const clock = useSharedValue(0)
  const reduced = useReducedMotion()
  const frame = useFrameCallback((info) => {
    'worklet'
    clock.value += Math.min(64, info.timeSincePreviousFrame ?? 16) / 1000
  }, false)

  useEffect(() => {
    frame.setActive(active && !reduced)
    return () => frame.setActive(false)
  }, [active, reduced, frame])

  return clock
}
