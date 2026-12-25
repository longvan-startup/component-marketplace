/** Slider value maths, shared by the gesture worklet and the accessible actions. */
interface Range {
  min: number
  max: number
}

export function ratioOf(range: Range, value: number): number {
  'worklet'
  const span = Math.max(range.max - range.min, 1e-6)
  return Math.min(1, Math.max(0, (value - range.min) / span))
}

/** Nearest step at a 0..1 position, without floating point tails. */
export function valueAt(range: Range & { step: number }, ratio: number): number {
  'worklet'
  const raw = range.min + ratio * (range.max - range.min)
  const snapped = range.min + Math.round((raw - range.min) / range.step) * range.step
  return Math.min(range.max, Math.max(range.min, Number(snapped.toFixed(4))))
}
