/** The popup grows out of the tapped card and shrinks back into it on close. */
import { useCallback, useEffect } from 'react'
import { BackHandler, type LayoutChangeEvent } from 'react-native'
import {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'
import { useBlurBehind } from '../../../shell/blur-behind'

export interface OriginRect {
  x: number
  y: number
  width: number
  height: number
}

const OPEN_MS = 560
const CLOSE_MS = 400
const EASE = Easing.inOut(Easing.cubic)

export function useBenchMotion(
  origin: OriginRect | null,
  onOpened: () => void,
  onClosed: () => void,
) {
  const reduced = useReducedMotion()
  const progress = useSharedValue(0)
  useBlurBehind(12, progress)
  /* where the open popup sits: its width and its centre */
  const place = useSharedValue({ width: 0, x: 0, y: 0 })

  const from = origin
    ? {
        x: origin.x + origin.width / 2,
        y: origin.y + origin.height / 2,
        width: origin.width,
      }
    : null

  const onLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const { x, y, width, height } = event.nativeEvent.layout
      const first = place.value.width === 0
      place.value = { width, x: x + width / 2, y: y + height / 2 }
      if (!first) return
      progress.value = withTiming(1, { duration: reduced ? 0 : OPEN_MS, easing: EASE }, (done) => {
        if (done) scheduleOnRN(onOpened)
      })
    },
    [place, progress, reduced, onOpened],
  )

  const close = useCallback(() => {
    progress.value = withTiming(0, { duration: reduced ? 0 : CLOSE_MS, easing: EASE }, (done) => {
      if (done) scheduleOnRN(onClosed)
    })
  }, [progress, reduced, onClosed])

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      close()
      return true
    })
    return () => subscription.remove()
  }, [close])

  const dialogStyle = useAnimatedStyle(() => {
    const p = progress.value
    const { width, x, y } = place.value
    if (width === 0) return { opacity: 0 }
    const small = from ? Math.min(1, from.width / width) : 0.94
    return {
      opacity: p === 0 ? 0 : 0.6 + 0.4 * p,
      transform: [
        { translateX: (from ? from.x - x : 0) * (1 - p) },
        { translateY: (from ? from.y - y : 24) * (1 - p) },
        { scale: small + (1 - small) * p },
      ],
    }
  })
  const scrimStyle = useAnimatedStyle(() => ({ opacity: progress.value }))
  return { dialogStyle, scrimStyle, onLayout, close }
}
