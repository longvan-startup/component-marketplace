/**
 * A tiny stand-in for a GSAP timeline: one track per animated value. Tweens are
 * added in order, start from the value at their time, and the latest started
 * tween wins. Tracks are built once in JS and sampled in worklets.
 */
import { backOut, cubicInOut, cubicOut, quadOut, sineInOut } from './timeline'

export type EaseName =
  | 'none'
  | 'in'
  | 'out'
  | 'inOut'
  | 'sineOut'
  | 'sineInOut'
  | 'cubicIn'
  | 'cubicOut'
  | 'cubicInOut'
  | 'back'
  | 'elastic'
type Elastic = readonly [amplitude: number, period: number]

export interface Tween {
  at: number
  duration: number
  to: number
  ease?: EaseName
  elastic?: Elastic
  /** back.out(overshoot) */
  overshoot?: number
}
interface Step extends Required<Omit<Tween, 'elastic'>> {
  from: number
  elastic: Elastic
}
export interface Track {
  initial: number
  steps: Step[]
}

/** GSAP elastic.out(amplitude, period) for amplitudes of 1 and up. */
function elastic(p: number, amplitude: number, period: number): number {
  'worklet'
  if (p >= 1) return 1
  const turn = period / (2 * Math.PI)
  const shift = turn * Math.asin(1 / amplitude)
  return amplitude * 2 ** (-10 * p) * Math.sin((p - shift) / turn) + 1
}

function ease(step: Step, p: number): number {
  'worklet'
  switch (step.ease) {
    case 'none':
      return p
    case 'in':
      return p * p
    case 'inOut':
      return p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2
    case 'sineOut':
      return Math.sin((p * Math.PI) / 2)
    case 'sineInOut':
      return sineInOut(p)
    case 'cubicOut':
      return cubicOut(p)
    case 'cubicIn':
      return p ** 3
    case 'cubicInOut':
      return cubicInOut(p)
    case 'back':
      return backOut(p, step.overshoot)
    case 'elastic':
      return elastic(p, step.elastic[0], step.elastic[1])
    default:
      return quadOut(p)
  }
}

export function sample(track: Track, t: number): number {
  'worklet'
  let active: Step | null = null
  for (const step of track.steps) {
    if (step.at <= t) active = step
    else break
  }
  if (!active) return track.initial
  if (active.duration === 0) return active.to
  const p = Math.min(1, (t - active.at) / active.duration)
  return active.from + (active.to - active.from) * ease(active, p)
}

export function buildTrack(initial: number, tweens: readonly Tween[]): Track {
  const track: Track = { initial, steps: [] }
  for (const tween of [...tweens].sort((a, b) => a.at - b.at)) {
    const from = sample(track, tween.at)
    track.steps.push({
      at: tween.at,
      duration: tween.duration,
      to: tween.to,
      ease: tween.ease ?? 'out',
      elastic: tween.elastic ?? [1, 0.3],
      overshoot: tween.overshoot ?? 1.7,
      from,
    })
  }
  return track
}
