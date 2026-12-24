/**
 * A UI-thread frame loop that stops itself. `tick` gets the frame time in
 * seconds and returns false once nothing moves; `wake` starts it again.
 */
import { useCallback, useEffect, useRef } from 'react'
import { type FrameCallback, useFrameCallback, useSharedValue } from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'

export function useFrameLoop(tick: (dt: number) => boolean) {
  const frameRef = useRef<FrameCallback | null>(null)
  /* a sleep request from before the latest wake must not stop the new run */
  const runRef = useRef(0)
  const run = useSharedValue(0)

  const stop = useCallback((fromRun: number) => {
    if (fromRun === runRef.current) frameRef.current?.setActive(false)
  }, [])

  const frame = useFrameCallback((info) => {
    'worklet'
    const moving = tick((info.timeSincePreviousFrame ?? 16) / 1000)
    if (!moving) scheduleOnRN(stop, run.value)
  }, false)

  useEffect(() => {
    frameRef.current = frame
    return () => frame.setActive(false)
  }, [frame])

  const wake = useCallback(() => {
    runRef.current += 1
    run.value = runRef.current
    frameRef.current?.setActive(true)
  }, [run])

  const sleep = useCallback(() => frameRef.current?.setActive(false), [])
  return { sleep, wake }
}
