import { scheduleOnUI } from 'react-native-worklets'

const CALM_FRAME_MS = 100
const CALM_FRAMES = 2
const GIVE_UP_MS = 1000

/**
 * Runs `start` on the UI thread once frames arrive on time again. A theme change
 * redraws the whole app, and an animation begun during that work would be over
 * before its first frame shows.
 */
export function whenCalm(start: () => void): void {
  scheduleOnUI(() => {
    'worklet'
    let first = -1
    let last = -1
    let calm = 0
    const step = (now: number) => {
      if (first < 0) first = now
      calm = last >= 0 && now - last < CALM_FRAME_MS ? calm + 1 : 0
      last = now
      if (calm >= CALM_FRAMES || now - first > GIVE_UP_MS) start()
      else requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  })
}
