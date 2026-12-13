/** Pure scale math and inertia stepping for the Tactile Vernier Ruler. */

export const RULER_MIN = 12
export const RULER_MAX = 200
export const RULER_PX_PER_UNIT = 10

export function clampRulerValue(value: number): number {
  return Math.max(RULER_MIN, Math.min(RULER_MAX, value))
}

/** Gaussian magnification curve peaking smoothly under the center needle. */
export function tickHeightForOffset(
  unit: number,
  distancePx: number,
  magnifyPx: number,
): { height: number; isMajor: boolean; opacity: number } {
  const isMajor = unit % 10 === 0
  const isMid = unit % 5 === 0
  const base = isMajor ? 34 : isMid ? 22 : 13
  const gauss = Math.exp(-(distancePx * distancePx) / 2600)
  return {
    height: base + gauss * magnifyPx,
    isMajor,
    opacity: isMajor ? 0.84 : 0.34 + gauss * 0.42,
  }
}

/** Advances inertial glide and spring easing by one frame; returns settled flag. */
export function stepRulerPhysics(state: {
  value: number
  target: number
  velocity: number
  friction: number
}): { value: number; target: number; velocity: number; settled: boolean } {
  let { value, target, velocity } = state
  if (Math.abs(velocity) > 0.02) {
    target = clampRulerValue(target + velocity)
    velocity *= state.friction
  } else {
    velocity = 0
  }
  value += (target - value) * 0.18
  const settled = velocity === 0 && Math.abs(target - value) < 0.02
  if (settled) value = target
  return { value, target, velocity, settled }
}

/** Formats the focal length into 3 zero-padded digits for rolling odometer strips. */
export function odometerDigits(value: number): readonly [number, number, number] {
  const clamped = Math.round(clampRulerValue(value))
  return [Math.floor(clamped / 100) % 10, Math.floor(clamped / 10) % 10, clamped % 10]
}
