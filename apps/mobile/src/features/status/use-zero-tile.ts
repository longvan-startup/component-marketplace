/**
 * The loose zero of the 404 page. It falls out of the tray on arrival, follows the
 * finger, leans with the speed of the drag, and on release snaps into the gap or
 * drops back to where it lay. A tap toggles the same two places.
 */
import { useEffect, useState } from 'react'
import { Gesture } from 'react-native-gesture-handler'
import {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'

import { backOut, bounceOut, quadOut, quartOut } from '../../effects/timeline'

export const TILE = { width: 80, height: 112 }
/** Where the zero lies after falling. */
const FALLEN = { x: 0.45 * TILE.width, y: 0.92 * TILE.height, turn: 16 }
const CLICK_SLOP = 5
/** The zero snaps in when it is let go this close to the gap. */
const SNAP = 0.5 * TILE.width
const MAX_TILT = 14

function landIn(p: number): number {
  'worklet'
  return backOut(p, 2)
}
function knockBack(p: number): number {
  'worklet'
  return backOut(p, 4)
}
function dropIn(p: number): number {
  'worklet'
  return p ** 3
}

export function useZeroTile() {
  const reduced = useReducedMotion()
  const [fixed, setFixed] = useState(false)
  const x = useSharedValue(reduced ? FALLEN.x : 0)
  const y = useSharedValue(reduced ? FALLEN.y : -160)
  const turn = useSharedValue(reduced ? FALLEN.turn : -6)
  const scale = useSharedValue(1)
  const shown = useSharedValue(reduced ? 1 : 0)
  const knock = useSharedValue(0)
  const grabbed = useSharedValue({ x: 0, y: 0 })

  /* through the gap, then onto the edge of the tray */
  useEffect(() => {
    if (reduced) return
    const drop = { duration: 360, easing: dropIn }
    const land = { duration: 850, easing: bounceOut }
    shown.value = withDelay(540, withTiming(1, drop))
    x.value = withDelay(900, withTiming(FALLEN.x, land))
    y.value = withDelay(540, withSequence(withTiming(0, drop), withTiming(FALLEN.y, land)))
    turn.value = withDelay(540, withSequence(withTiming(0, drop), withTiming(FALLEN.turn, land)))
  }, [reduced, shown, x, y, turn])

  const place = (next: boolean) => {
    'worklet'
    const duration = reduced ? 0 : next ? 450 : 750
    const move = { duration, easing: next ? landIn : bounceOut }
    x.value = withTiming(next ? 0 : FALLEN.x, move)
    y.value = withTiming(next ? 0 : FALLEN.y, move)
    turn.value = withTiming(next ? 0 : FALLEN.turn, move)
    scale.value = withTiming(1, move)
    if (next && !reduced) {
      knock.value = withDelay(
        160,
        withSequence(
          withTiming(4, { duration: 70, easing: quadOut }),
          withTiming(0, { duration: 400, easing: knockBack }),
        ),
      )
    }
    scheduleOnRN(setFixed, next)
  }

  const pan = Gesture.Pan()
    .minDistance(CLICK_SLOP)
    .maxPointers(1)
    .onBegin(() => {
      scale.value = withTiming(1.06, { duration: 150, easing: quadOut })
    })
    .onStart(() => {
      grabbed.value = { x: x.value, y: y.value }
    })
    .onChange((event) => {
      x.value = grabbed.value.x + event.translationX
      y.value = grabbed.value.y + event.translationY
      const lean = Math.max(-MAX_TILT, Math.min(MAX_TILT, event.changeX * 1.5))
      turn.value = withTiming(lean, { duration: 250, easing: quadOut })
    })
    .onEnd((_event, done) => place(done && Math.hypot(x.value, y.value) < SNAP))
    .onFinalize(() => {
      scale.value = withTiming(1, { duration: 150 })
    })
  const tap = Gesture.Tap().onEnd(() => place(!fixed))

  const tile = useAnimatedStyle(() => ({
    opacity: shown.value,
    transform: [
      { translateX: x.value },
      { translateY: y.value },
      { rotate: `${turn.value}deg` },
      { scale: scale.value },
    ],
  }))
  return { fixed, toggle: () => place(!fixed), gesture: Gesture.Race(pan, tap), tile, knock }
}

/** One of the fours: drops in on arrival and gives a small knock when the zero lands. */
export function useFourStyle(index: number, knock: { value: number }) {
  const reduced = useReducedMotion()
  const arrived = useSharedValue(reduced ? 1 : 0)
  useEffect(() => {
    if (reduced) return
    arrived.value = withDelay(150 + index * 90, withTiming(1, { duration: 500, easing: quartOut }))
  }, [arrived, index, reduced])
  return useAnimatedStyle(() => ({
    opacity: arrived.value,
    transform: [{ translateY: -90 * (1 - arrived.value) + knock.value }],
  }))
}
