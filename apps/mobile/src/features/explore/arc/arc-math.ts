/** Ring and pose maths of the web 3D arc, phone (compact) numbers. */

export const ARC = {
  perspective: 1450,
  dragPxPerCard: 250,
  dragSlop: 8,
  flick: 0.22,
  autoOrbitMs: 5600,
  cardWidth: 312,
  cardHeight: 340,
  stageHeight: 396,
} as const

const STRIDE = 228
const HIDDEN_AT = 3.2

/** Signed distance on an endless ring, in [-count/2, count/2]. */
export function ringDelta(index: number, position: number, count: number): number {
  'worklet'
  if (count <= 0) return 0
  const raw = (((index - position) % count) + count) % count
  return raw > count / 2 ? raw - count : raw
}

export function wrapIndex(value: number, count: number): number {
  'worklet'
  if (count <= 0) return 0
  return ((Math.round(value) % count) + count) % count
}

export interface ArcPose {
  x: number
  y: number
  z: number
  rotateY: number
  rotateZ: number
  scale: number
  opacity: number
  /** 0..1 black veil, the native form of the web brightness filter */
  shade: number
}

export function arcPose(offset: number, velocity: number): ArcPose {
  'worklet'
  const abs = Math.abs(offset)
  const sign = offset < 0 ? -1 : 1
  if (abs > HIDDEN_AT) {
    return {
      x: sign * 900,
      y: 40,
      z: -520,
      rotateY: sign * -62,
      rotateZ: 0,
      scale: 0.64,
      opacity: 0,
      shade: 0.45,
    }
  }
  const curved = Math.sin(Math.min(abs, 2.8) * 0.58) / Math.sin(0.58)
  const vel = Math.max(-7, Math.min(7, velocity))
  return {
    x: sign * curved * STRIDE,
    y: abs ** 1.55 * 11,
    z: -(abs ** 1.35) * 115,
    rotateY: Math.max(-56, Math.min(56, -offset * 22 + vel * 2.2)),
    rotateZ: Math.max(-5, Math.min(5, offset * 1.4 - vel * 0.45)),
    scale: Math.max(0.7, 1 - abs * 0.115),
    opacity: abs <= 1.25 ? 1 : Math.max(0, 1 - (abs - 1.25) * 0.52),
    shade: 1 - Math.max(0.52, 1 - abs * 0.19),
  }
}

/**
 * React Native has no translateZ. Depth under perspective only scales the
 * card and its offset by this factor, so the result matches the web exactly.
 */
export function depthScale(z: number): number {
  'worklet'
  return ARC.perspective / (ARC.perspective - z)
}

export interface RingState {
  position: number
  velocity: number
  settled: boolean
}

export function stepRing(
  position: number,
  velocity: number,
  target: number,
  dt: number,
): RingState {
  'worklet'
  const h = Math.min(dt, 0.04)
  const nextVelocity = velocity + ((target - position) * 155 - velocity * 21) * h
  const nextPosition = position + nextVelocity * h
  if (Math.abs(target - nextPosition) < 0.0008 && Math.abs(nextVelocity) < 0.002) {
    return { position: target, velocity: 0, settled: true }
  }
  return { position: nextPosition, velocity: nextVelocity, settled: false }
}
