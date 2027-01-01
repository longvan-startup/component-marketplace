/**
 * Header rules of the web: transparent at the very top, solid after scrolling,
 * slides away while scrolling down and returns as soon as it scrolls up.
 */
import {
  type SharedValue,
  useAnimatedReaction,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'

import { BAR_SLIDE, useChrome } from '../../shell/chrome-context'

const ALWAYS_VISIBLE_PX = 72
const DIRECTION_PX = 6
const SOLID_AFTER_PX = 8

export function useStickyHeader(scrollY: SharedValue<number>, height: number) {
  const reduced = useReducedMotion()
  const { away } = useChrome()
  const hidden = useSharedValue(0)
  const solid = useSharedValue(0)
  const travel = useSharedValue(0)

  useAnimatedReaction(
    () => scrollY.value,
    (y, previous) => {
      const move = (to: number) => {
        if (away.value === to) return
        away.value = to
        hidden.value = reduced ? to : withTiming(to, BAR_SLIDE)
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
