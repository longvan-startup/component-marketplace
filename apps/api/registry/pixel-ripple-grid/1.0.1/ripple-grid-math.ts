/** Pure Manhattan-distance wave math and 8-bit quantized brightness steps for PixelRippleGrid. */

export type PixelRipplePalette = 'cyber' | 'emerald' | 'sunset' | 'mono'

export interface PixelWavePulse {
  col: number
  row: number
  age: number
}

/** Quantizes continuous energy [0..1] into 5 crisp 8-bit retro brightness levels. */
export function quantizePixelStep(energy: number): number {
  const clamped = Math.max(0, Math.min(1, energy))
  if (clamped < 0.08) return 0
  if (clamped < 0.28) return 0.25
  if (clamped < 0.52) return 0.5
  if (clamped < 0.78) return 0.78
  return 1
}

/** Computes Manhattan square-wave ring intensity for a cell relative to an expanding pulse. */
export function sampleSquareWaveEnergy(
  col: number,
  row: number,
  pulse: PixelWavePulse,
  speedCellsPerSec: number,
): number {
  const dist = Math.abs(col - pulse.col) + Math.abs(row - pulse.row)
  const waveRadius = pulse.age * speedCellsPerSec
  const ringDelta = Math.abs(dist - waveRadius)
  if (ringDelta > 2.2) return 0
  const fade = Math.max(0, 1 - pulse.age * 0.65)
  return Math.max(0, (1 - ringDelta / 2.2) * fade)
}
