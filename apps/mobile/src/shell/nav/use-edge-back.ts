/**
 * Swipe from the left edge to go back, as on iPhone: the page follows the finger
 * and leaves past a third of the screen or on a quick flick.
 */
import { useEffect, useMemo } from 'react'
import { Gesture } from 'react-native-gesture-handler'
import { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { useSafeAreaFrame } from 'react-native-safe-area-context'
import { scheduleOnRN } from 'react-native-worklets'

import { leavesPage } from './edge-back'
import { useNav } from './nav-context'

const EDGE = 28
const RETURN_MS = 200

export function useEdgeBack() {
  const { back, route } = useNav()
  const { width } = useSafeAreaFrame()
  const drag = useSharedValue(0)

  /* a page that stays mounted for the previous route starts in place again */
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs on every route change
  useEffect(() => {
    drag.value = 0
  }, [route, drag])

  const gesture = useMemo(
    () =>
      Gesture.Pan()
        .hitSlop({ left: 0, width: EDGE })
        .activeOffsetX(12)
        .failOffsetY([-16, 16])
        .onUpdate((event) => {
          drag.value = Math.max(0, event.translationX)
        })
        .onEnd((event) => {
          /* the page's own exit slide carries it on from under the finger */
          if (leavesPage(event.translationX, event.velocityX, width)) scheduleOnRN(back)
          else drag.value = withTiming(0, { duration: RETURN_MS })
        }),
    [back, drag, width],
  )
  const dragStyle = useAnimatedStyle(() => ({ transform: [{ translateX: drag.value }] }))
  return { gesture, dragStyle }
}
