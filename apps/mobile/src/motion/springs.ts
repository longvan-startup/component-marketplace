/**
 * Reanimated 4 motion constants and pure gesture threshold helpers.
 * Kept free of React Native runtime imports so Bun unit tests can exercise
 * every threshold deterministically.
 */

export const TACTILE_SPRING = {
  damping: 20,
  stiffness: 290,
  mass: 0.75,
} as const

export const SHEET_SPRING = {
  damping: 26,
  stiffness: 260,
  mass: 0.9,
} as const

export const TAB_SPRING = {
  damping: 22,
  stiffness: 320,
  mass: 0.8,
} as const

export const SHEET_DISMISS_DISTANCE = 110
export const SHEET_DISMISS_VELOCITY = 0.85
export const TAB_SWIPE_DISTANCE = 54
export const TAB_SWIPE_VELOCITY = 0.35

export function shouldDismissSheet(dy: number, vy: number): boolean {
  return dy > SHEET_DISMISS_DISTANCE || (dy > 32 && vy > SHEET_DISMISS_VELOCITY)
}

export function clampSheetOffset(dy: number, maxUpwardPull = -36): number {
  if (dy < 0) {
    const resisted = dy * 0.25
    return Math.max(maxUpwardPull, resisted)
  }
  return dy
}

export function resolveSwipeTabDelta(dx: number, vx: number): -1 | 0 | 1 {
  if (dx <= -TAB_SWIPE_DISTANCE || (dx < -24 && vx <= -TAB_SWIPE_VELOCITY)) {
    return 1
  }
  if (dx >= TAB_SWIPE_DISTANCE || (dx > 24 && vx >= TAB_SWIPE_VELOCITY)) {
    return -1
  }
  return 0
}

export function clampDialValue(value: number, min = 0, max = 100): number {
  return Math.min(max, Math.max(min, Math.round(value)))
}
