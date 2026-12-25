/**
 * Opening in three beats, like the web: a small pill pops up, its edges expand
 * sideways, then the results unfold downwards. Closing plays it back faster.
 */
import { useCallback, useEffect } from 'react'
import {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'

import {
  backOut,
  clamp01,
  cubicInOut,
  lerp,
  quadInOut,
  quadOut,
  quartOut,
  segment,
} from '../../effects/timeline'
import type { OriginRect } from '../catalog/bench/use-bench-motion'

const PILL = 136
const BAR = 64
const POP = 0.28
const EXPAND_AT = POP + 0.04
const EXPAND = 0.36
const UNFOLD_AT = EXPAND_AT + EXPAND - 0.04
const UNFOLD = 0.3
const OPEN_S = UNFOLD_AT + UNFOLD
const CLOSE_S = 0.55

function quartInOut(p: number): number {
  'worklet'
  return p < 0.5 ? 8 * p ** 4 : 1 - (2 - 2 * p) ** 4 / 2
}

const linear = (seconds: number) => ({ duration: seconds * 1000, easing: Easing.linear })

const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value))

/** Where the pill starts: at the control that opened it, else just above its place. */
export function pillOffset(origin: OriginRect | null, centre: number, top: number) {
  if (!origin) return { x: 0, y: -30 }
  return {
    x: clamp(origin.x + origin.width / 2 - centre, 240),
    y: clamp(origin.y + origin.height / 2 - (top + BAR / 2), 110),
  }
}

export function useSearchMorph(
  size: { width: number; height: number },
  offset: { x: number; y: number },
  onOpened: () => void,
  onClosed: () => void,
) {
  const reduced = useReducedMotion()
  const opening = useSharedValue(reduced ? OPEN_S : 0)
  const closing = useSharedValue(0)

  useEffect(() => {
    if (reduced) {
      onOpened()
      return
    }
    opening.value = withTiming(OPEN_S, linear(OPEN_S), (done) => {
      if (done) scheduleOnRN(onOpened)
    })
  }, [opening, reduced, onOpened])

  const close = useCallback(() => {
    if (reduced) {
      onClosed()
      return
    }
    closing.value = withTiming(CLOSE_S, linear(CLOSE_S), (done) => {
      if (done) scheduleOnRN(onClosed)
    })
  }, [closing, reduced, onClosed])

  const panel = useAnimatedStyle(() => {
    const pop = backOut(segment(opening.value, 0, POP), 1.65)
    const wide = quartInOut(segment(opening.value, EXPAND_AT, EXPAND))
    const tall = quartOut(segment(opening.value, UNFOLD_AT, UNFOLD))
    const fold = quadInOut(segment(closing.value, 0, 0.18))
    const narrow = cubicInOut(segment(closing.value, 0.14, 0.26))
    const drop = segment(closing.value, 0.37, 0.18) ** 2
    const width = lerp(PILL, size.width, wide * (1 - narrow))
    return {
      width,
      height: lerp(BAR, size.height, tall * (1 - fold)),
      borderRadius: lerp(BAR / 2, 24, wide * (1 - narrow)),
      opacity: clamp01(pop) * (1 - drop),
      transform: [
        { translateX: offset.x * (1 - pop) + offset.x * 0.45 * drop },
        { translateY: offset.y * (1 - pop) + offset.y * 0.45 * drop },
        { scale: lerp(0.76, 1, pop) * lerp(1, 0.8, drop) },
      ],
    }
  })
  const icon = useAnimatedStyle(() => {
    const out = segment(opening.value, EXPAND_AT, 0.14) ** 2
    const back = quadOut(segment(closing.value, 0.26, 0.12))
    const shown = Math.max(1 - out, back)
    return { opacity: shown, transform: [{ scale: lerp(0.72, 1, shown) }] }
  })
  const header = useAnimatedStyle(() => ({
    opacity:
      quadOut(segment(opening.value, EXPAND_AT + 0.1, 0.22)) *
      (1 - segment(closing.value, 0.16, 0.14) ** 2),
  }))
  const body = useAnimatedStyle(() => {
    const p = quadOut(segment(opening.value, UNFOLD_AT + 0.05, 0.24))
    return {
      opacity: p * (1 - segment(closing.value, 0, 0.12) ** 2),
      transform: [{ translateY: 10 * (1 - p) }],
    }
  })
  return { panel, icon, header, body, close }
}
