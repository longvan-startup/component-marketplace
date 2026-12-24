/** Whether a swipe from the left edge ends by leaving the page. */
const SHARE = 1 / 3
const FLICK = 600

export function leavesPage(distance: number, velocity: number, width: number): boolean {
  'worklet'
  if (velocity < -FLICK) return false
  return distance > width * SHARE || (velocity > FLICK && distance > 0)
}
