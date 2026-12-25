/**
 * Header rules of the web: transparent at the very top, solid after scrolling,
 * slides away while scrolling down and returns as soon as it scrolls up.
 */
import {
  Easing,
  type SharedValue,
  useAnimatedReaction,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'

const ALWAYS_VISIBLE_PX = 72
const DIRECTION_PX = 6
const SLIDE = { duration: 350, easing: Easing.out(Easing.cubic) }
const SOLID_AFTER_PX = 8

export function useStickyHeader(scrollY: SharedValue<number>, height: number) {
  const reduced = useReducedMotion()
  const hidden = useSharedValue(0)
  const solid = useSharedValue(0)
  const travel = useSharedValue(0)
  const target = useSharedValue(0)

  useAnimatedReaction(
    () => scrollY.value,
    (y, previous) => {
      const move = (to: number) => {
        if (target.value === to) return
        target.value = to
        hidden.value = reduced ? to : withTiming(to, SLIDE)
      }
      const nextSolid = y > SOLID_AFTER_PX ? 1 : 0
      solid.value = withTiming(nextSolid, { duration: 200 })
      if (y <= ALWAYS_VISIBLE_PX || previous === null) {
        travel.value = 0
        move(0)
        return
      }
      const delta = y - previous
      if (delta === 0) return
      travel.value = Math.sign(travel.value) === Math.sign(delta) ? travel.value + delta : delta
      if (travel.value > DIRECTION_PX) move(1)
      else if (travel.value < -DIRECTION_PX) move(0)
    },
  )

  const slideStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -hidden.value * height }],
  }))
  const solidStyle = useAnimatedStyle(() => ({ opacity: solid.value }))
  return { slideStyle, solidStyle }
}
