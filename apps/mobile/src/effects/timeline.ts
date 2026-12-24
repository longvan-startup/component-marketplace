/**
 * GSAP eases and repeat rules as pure functions of a clock in seconds, so a
 * native loop lands on the same value as the web tween at the same time.
 * GSAP names: power1 = quad, power2 = cubic, power3 = quart.
 */

export function clamp01(p: number): number {
  'worklet'
  return Math.min(1, Math.max(0, p))
}

export function lerp(from: number, to: number, p: number): number {
  'worklet'
  return from + (to - from) * p
}

/** sine.inOut */
export function sineInOut(p: number): number {
  'worklet'
  return 0.5 - Math.cos(Math.PI * p) / 2
}

/** power1.out, the GSAP default when a tween names no ease */
export function quadOut(p: number): number {
  'worklet'
  return 1 - (1 - p) ** 2
}

/** power1.inOut */
export function quadInOut(p: number): number {
  'worklet'
  return p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2
}

/** power2.out */
export function cubicOut(p: number): number {
  'worklet'
  return 1 - (1 - p) ** 3
}

/** power2.inOut */
export function cubicInOut(p: number): number {
  'worklet'
  return p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2
}

/** power3.out */
export function quartOut(p: number): number {
  'worklet'
  return 1 - (1 - p) ** 4
}

/** back.out(overshoot) */
export function backOut(p: number, overshoot: number): number {
  'worklet'
  const q = p - 1
  return q * q * ((overshoot + 1) * q + overshoot) + 1
}

/** GSAP bounce.out: lands, then hops three times, lower each time. */
export function bounceOut(p: number): number {
  'worklet'
  const pull = 7.5625
  const hop = (at: number, height: number) => pull * (p - at / 2.75) ** 2 + height
  if (p < 1 / 2.75) return pull * p * p
  if (p < 2 / 2.75) return hop(1.5, 0.75)
  if (p < 2.5 / 2.75) return hop(2.25, 0.9375)
  return hop(2.625, 0.984375)
}

/** Progress 0..1 of a tween placed at `start` on a timeline. */
export function segment(t: number, start: number, duration: number): number {
  'worklet'
  return clamp01((t - start) / duration)
}

/** repeat: -1, ease none. */
export function spin(t: number, duration: number): number {
  'worklet'
  return (t % duration) / duration
}

/** repeat: -1 with repeatDelay. Holds at 1 during the gap. */
export function repeatGap(t: number, duration: number, gap: number): number {
  'worklet'
  return clamp01((t % (duration + gap)) / duration)
}

/** repeat: -1, yoyo, with optional delay and repeatDelay between the passes. */
export function yoyo(t: number, duration: number, delay = 0, gap = 0): number {
  'worklet'
  const local = t - delay
  if (local <= 0) return 0
  const pass = duration + gap
  const p = clamp01((local % pass) / duration)
  return Math.floor(local / pass) % 2 === 0 ? p : 1 - p
}

/** elastic.out(1, period) */
export function elasticOut(p: number, period: number): number {
  'worklet'
  if (p <= 0) return 0
  if (p >= 1) return 1
  return 2 ** (-10 * p) * Math.sin(((p - period / 4) * 2 * Math.PI) / period) + 1
}
