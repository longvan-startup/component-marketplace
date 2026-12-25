/** Spring ring behind the 3D arc: drag, flick, dock jumps and the slow auto orbit. */
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Gesture } from 'react-native-gesture-handler'
import { useAnimatedReaction, useReducedMotion, useSharedValue } from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'

import { useFrameLoop } from '../../../effects/use-frame-loop'
import { ARC, ringDelta, stepRing, wrapIndex } from './arc-math'

export function useArcRing(count: number, active: boolean) {
  const reduced = useReducedMotion()
  const position = useSharedValue(0)
  const velocity = useSharedValue(0)
  const target = useSharedValue(0)
  const dragging = useSharedValue(false)
  const dragFrom = useSharedValue(0)
  const [activeIndex, setActiveIndex] = useState(0)
  const [held, setHeld] = useState(false)

  const { wake } = useFrameLoop((dt) => {
    'worklet'
    if (dragging.value) return true
    const next = stepRing(position.value, velocity.value, target.value, dt)
    position.value = next.position
    velocity.value = next.velocity
    return !next.settled
  })

  const commit = useCallback(
    (next: number) => {
      target.value = next
      if (reduced) {
        position.value = next
        velocity.value = 0
        return
      }
      wake()
    },
    [position, reduced, target, velocity, wake],
  )

  const step = useCallback(
    (delta: 1 | -1) => {
      if (count > 1) commit(Math.round(target.value) + delta)
    },
    [commit, count, target],
  )

  const orbitTo = useCallback(
    (index: number) => {
      if (count > 1) commit(position.value + ringDelta(index, position.value, count))
    },
    [commit, count, position],
  )

  useAnimatedReaction(
    () => wrapIndex(dragging.value ? position.value : target.value, count),
    (index, previous) => {
      if (index !== previous) scheduleOnRN(setActiveIndex, index)
    },
  )

  useEffect(() => {
    if (!active || held || reduced || count < 2) return
    const timer = setInterval(() => step(1), ARC.autoOrbitMs)
    return () => clearInterval(timer)
  }, [active, count, held, reduced, step])

  const pan = useMemo(
    () =>
      Gesture.Pan()
        .activeOffsetX([-ARC.dragSlop, ARC.dragSlop])
        .failOffsetY([-14, 14])
        .onStart(() => {
          dragging.value = true
          dragFrom.value = position.value
          velocity.value = 0
          scheduleOnRN(setHeld, true)
        })
        .onUpdate((event) => {
          position.value = dragFrom.value - event.translationX / ARC.dragPxPerCard
          velocity.value = -event.velocityX / ARC.dragPxPerCard
        })
        .onFinalize(() => {
          if (!dragging.value) return
          dragging.value = false
          scheduleOnRN(setHeld, false)
          scheduleOnRN(commit, Math.round(position.value + velocity.value * ARC.flick))
        }),
    [commit, dragFrom, dragging, position, velocity],
  )

  return { activeIndex, orbitTo, pan, position, step, velocity }
}
