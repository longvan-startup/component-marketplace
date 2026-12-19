/**
 * Pure 3D cylindrical arc geometry, shortest-path ring wrap math, and Gaussian
 * dock magnification for the Home 3D Spatial Kinetic Showcase.
 */

export interface ArcCardPose {
  xPx: number
  yPx: number
  zPx: number
  rotateYDeg: number
  rotateZDeg: number
  scale: number
  opacity: number
  blurPx: number
  brightness: number
  zIndex: number
  visible: boolean
}

/** Wraps an arbitrary index offset into [-count/2, count/2) for infinite ring travel. */
export function shortestRingDelta(cardIndex: number, ringPos: number, count: number): number {
  if (count <= 0) return 0
  const raw = (((cardIndex - ringPos) % count) + count) % count
  return raw > count / 2 ? raw - count : raw
}

/** Normalizes any floating ring index into [0, count). */
export function wrapRingIndex(value: number, count: number): number {
  if (count <= 0) return 0
  return ((Math.round(value) % count) + count) % count
}

/**
 * Maps a card's signed distance `offset` from center focus (0 = active centerpiece)
 * plus live angular `velocity` (cards/sec) into real 3D perspective coordinates.
 */
export function computeArcPose(offset: number, velocity: number, compact: boolean): ArcCardPose {
  const abs = Math.abs(offset)
  if (abs > 3.2) {
    return {
      xPx: Math.sign(offset) * 900,
      yPx: 40,
      zPx: -520,
      rotateYDeg: Math.sign(offset) * -62,
      rotateZDeg: 0,
      scale: 0.64,
      opacity: 0,
      blurPx: 4,
      brightness: 0.55,
      zIndex: 0,
      visible: false,
    }
  }

  // Smooth curved horizontal spread that tightens subtly at higher angles (cylinder projection)
  const stride = compact ? 228 : 305
  const sign = offset < 0 ? -1 : 1
  const curved = Math.sin(Math.min(abs, 2.8) * 0.58) / Math.sin(0.58)
  const xPx = sign * curved * stride

  // Parabolic arc lift + real -Z depth recession
  const yPx = abs === 0 ? 0 : abs ** 1.55 * (compact ? 11 : 15)
  const zPx = abs === 0 ? 0 : -(abs ** 1.35) * (compact ? 115 : 150)

  // Centerpiece faces viewer squarely; flanking cards angle inward along the gallery curve
  const clampVel = Math.max(-7, Math.min(7, velocity))
  const rotateYDeg = Math.max(-56, Math.min(56, -offset * (compact ? 22 : 25) + clampVel * 2.2))
  const rotateZDeg = Math.max(-5, Math.min(5, offset * 1.4 - clampVel * 0.45))

  const scale = Math.max(0.7, 1 - abs * (compact ? 0.115 : 0.105))
  const opacity = abs <= 1.25 ? 1 : Math.max(0, 1 - (abs - 1.25) * 0.52)
  const blurPx = abs <= 0.35 ? 0 : Math.min(2.6, (abs - 0.35) * 1.05)
  const brightness = Math.max(0.52, 1 - abs * 0.19)
  const zIndex = Math.round(100 - abs * 25)

  return {
    xPx,
    yPx,
    zPx,
    rotateYDeg,
    rotateZDeg,
    scale,
    opacity,
    blurPx,
    brightness,
    zIndex,
    visible: opacity > 0.02,
  }
}

/**
 * Critically-damped spring integration step toward `target` with velocity carry.
 * Returns settled flag so the GSAP frame loop sleeps at 0% idle CPU.
 */
export function stepRingSpring(
  pos: number,
  vel: number,
  target: number,
  dt: number,
  stiffness = 155,
  damping = 21,
): { pos: number; vel: number; settled: boolean } {
  const h = Math.min(dt, 0.04)
  const acc = (target - pos) * stiffness - vel * damping
  const nextVel = vel + acc * h
  const nextPos = pos + nextVel * h
  const settled = Math.abs(target - nextPos) < 0.0008 && Math.abs(nextVel) < 0.002
  return settled
    ? { pos: target, vel: 0, settled: true }
    : { pos: nextPos, vel: nextVel, settled: false }
}

/** Gaussian macOS-dock magnification factor (1.0 at rest up to 1.38 under pointer). */
export function dockWaveScale(index: number, hoverIndex: number | null): number {
  if (hoverIndex === null) return 1
  const dist = index - hoverIndex
  return 1 + 0.36 * Math.exp(-(dist * dist) / 1.45)
}

/** Writes a computed 3D pose directly to a card's GPU style properties. */
export function applyArcPose(el: HTMLElement, pose: ArcCardPose): void {
  el.style.transform = `translate3d(${pose.xPx.toFixed(1)}px, ${pose.yPx.toFixed(1)}px, ${pose.zPx.toFixed(1)}px) rotateY(${pose.rotateYDeg.toFixed(2)}deg) rotateZ(${pose.rotateZDeg.toFixed(2)}deg) scale(${pose.scale.toFixed(3)})`
  el.style.opacity = pose.opacity.toFixed(3)
  el.style.filter =
    pose.blurPx > 0.05
      ? `blur(${pose.blurPx.toFixed(2)}px) brightness(${pose.brightness.toFixed(2)})`
      : `brightness(${pose.brightness.toFixed(2)})`
  el.style.zIndex = String(pose.zIndex)
  el.style.pointerEvents = pose.visible ? 'auto' : 'none'
}

export interface ArcDragState {
  active: boolean
  captured: boolean
  pid: number
  x0: number
  p0: number
  lx: number
  lt: number
  moved: boolean
}

export function createArcDrag(active = false, pid = -1, x = 0, pos = 0): ArcDragState {
  return {
    active,
    captured: false,
    pid,
    x0: x,
    p0: pos,
    lx: x,
    lt: performance.now(),
    moved: false,
  }
}
