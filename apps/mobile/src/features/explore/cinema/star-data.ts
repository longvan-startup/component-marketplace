export interface Star {
  x: number
  y: number
  r: number
  depth: number
  alpha: number
  phase: number
  violet: boolean
}

/** Same seed and ranges as the web starfield, so both skies match. */
export function buildStars(count: number): Star[] {
  let seed = 90210
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }
  return Array.from({ length: count }, (_, i) => ({
    x: rand(),
    y: rand(),
    r: 0.65 + rand() * 1.15,
    depth: 22 + rand() * 75,
    alpha: 0.28 + rand() * 0.62,
    phase: rand() * Math.PI * 2,
    violet: i % 5 === 0,
  }))
}

const STAGGER = 0.04
const DURATION = 0.12
const HOLD = 0.32
const DIM = 0.22

/** Opacity of one manifesto letter at a scroll progress of 0..1. */
export function letterOpacity(progress: number, index: number, count: number): number {
  'worklet'
  const total = (count - 1) * STAGGER + DURATION + HOLD
  const p = (progress * total - index * STAGGER) / DURATION
  return DIM + (1 - DIM) * Math.max(0, Math.min(1, p))
}
