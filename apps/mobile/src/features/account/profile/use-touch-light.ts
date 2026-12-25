/** Where a finger rests on the hero, eased the way the web eases the pointer. */
import { useMemo, useRef } from 'react'
import type { GestureResponderEvent, LayoutChangeEvent, View } from 'react-native'
import {
  type SharedValue,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'

import { quartOut } from '../../../effects/timeline'

export interface TouchLight {
  /** -0.5 to 0.5 across the hero */
  leanX: SharedValue<number>
  leanY: SharedValue<number>
  /** px from the light's resting place */
  glowX: SharedValue<number>
  glowY: SharedValue<number>
  still: boolean
}

const LEAN = { duration: 900, easing: quartOut }
const GLOW = { duration: 600, easing: quartOut }

export function useTouchLight() {
  const still = useReducedMotion()
  const leanX = useSharedValue(0)
  const leanY = useSharedValue(0)
  const glowX = useSharedValue(0)
  const glowY = useSharedValue(0)
  const ref = useRef<React.ComponentRef<typeof View>>(null)
  const box = useRef({ x: 0, y: 0, width: 1, height: 1 })

  return useMemo(() => {
    const light: TouchLight = { leanX, leanY, glowX, glowY, still }
    const follow = (event: GestureResponderEvent) => {
      if (still) return
      const { x, y, width, height } = box.current
      const px = (event.nativeEvent.pageX - x) / width
      const py = (event.nativeEvent.pageY - y) / height
      leanX.value = withTiming(px - 0.5, LEAN)
      leanY.value = withTiming(py - 0.5, LEAN)
      glowX.value = withTiming((px - 0.75) * width, GLOW)
      glowY.value = withTiming((py - 0.5) * height, GLOW)
    }
    const measure = () =>
      ref.current?.measureInWindow((x, y, width, height) => {
        if (width > 0) box.current = { x, y, width, height }
      })
    const rest = () => {
      leanX.value = withTiming(0, LEAN)
      leanY.value = withTiming(0, LEAN)
      glowX.value = withTiming(0, GLOW)
      glowY.value = withTiming(0, GLOW)
    }
    const touchProps = {
      ref,
      onLayout: (_event: LayoutChangeEvent) => measure(),
      onTouchStart: (event: GestureResponderEvent) => {
        measure()
        follow(event)
      },
      onTouchMove: follow,
      onTouchEnd: rest,
      onTouchCancel: rest,
    }
    return { light, touchProps }
  }, [leanX, leanY, glowX, glowY, still])
}
