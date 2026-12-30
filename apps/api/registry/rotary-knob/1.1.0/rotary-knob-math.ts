/** Pure geometry, detent quantization, channel readouts, and Web Audio clicks for RotaryDetentKnob. */
import type { MutableRefObject } from 'react'

export type KnobChannel = 'gain' | 'filter' | 'tempo'

export const MIN_ANGLE_DEG = -135
export const MAX_ANGLE_DEG = 135
const SWEEP_DEG = MAX_ANGLE_DEG - MIN_ANGLE_DEG

/** Clamps a normalized 0..1 value and quantizes it to the nearest detent step. */
export function snapToDetent(norm: number, detents: number) {
  const safeDetents = Math.max(4, Math.round(detents))
  const clamped = Math.max(0, Math.min(1, norm))
  const step = Math.round(clamped * safeDetents)
  const snappedNorm = step / safeDetents
  const angleDeg = MIN_ANGLE_DEG + snappedNorm * SWEEP_DEG
  return { step, norm: snappedNorm, angleDeg }
}

/**
 * Converts pointer coordinates around the knob center to a 0..1 normalized value.
 * Guards the 6-o'clock dead zone using `prevNorm` so twisting past an end-stop
 * never wraps abruptly to the opposite extreme.
 */
export function pointerAngleToNorm(
  cx: number,
  cy: number,
  clientX: number,
  clientY: number,
  prevNorm: number,
): number {
  const dx = clientX - cx
  const dy = clientY - cy
  if (dx * dx + dy * dy < 36) return prevNorm
  // Angle in degrees where 0° is 12 o'clock, +90° is 3 o'clock, -90° is 9 o'clock
  const deg = (Math.atan2(dx, -dy) * 180) / Math.PI
  if (deg < MIN_ANGLE_DEG || deg > MAX_ANGLE_DEG) {
    return prevNorm >= 0.5 ? 1 : 0
  }
  const raw = (deg - MIN_ANGLE_DEG) / SWEEP_DEG
  if (prevNorm > 0.85 && raw < 0.2) return 1
  if (prevNorm < 0.15 && raw > 0.8) return 0
  return Math.max(0, Math.min(1, raw))
}

/** Formats realistic studio hardware readouts per channel. */
export function formatChannelReadout(channel: KnobChannel, norm: number): string {
  const n = Math.max(0, Math.min(1, norm))
  if (channel === 'gain') {
    const db = -48 + n * 60
    const sign = db > 0.05 ? '+' : ''
    return `${sign}${db.toFixed(1)} dB`
  }
  if (channel === 'filter') {
    const hz = 80 * (18400 / 80) ** n
    return hz >= 1000 ? `${(hz / 1000).toFixed(2)} kHz` : `${Math.round(hz)} Hz`
  }
  return `${Math.round(60 + n * 120)} BPM`
}

/** Synthesizes a subtle 12ms mechanical detent tick (plus heavier end-stop clunk). */
export function playDetentAudio(
  ctxRef: MutableRefObject<AudioContext | null>,
  step: number,
  detents: number,
  isEndStop: boolean,
): void {
  if (typeof window === 'undefined') return
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctx) return
  try {
    if (!ctxRef.current) ctxRef.current = new Ctx()
    const ctx = ctxRef.current
    if (ctx.state === 'suspended') void ctx.resume()
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    const ratio = step / Math.max(1, detents)
    const baseHz = isEndStop ? 260 : 720 + ratio * 760
    osc.type = isEndStop ? 'triangle' : 'sine'
    osc.frequency.setValueAtTime(baseHz, now)
    osc.frequency.exponentialRampToValueAtTime(Math.max(110, baseHz * 0.42), now + 0.018)
    gain.gain.setValueAtTime(isEndStop ? 0.11 : 0.06, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (isEndStop ? 0.032 : 0.018))
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.036)
  } catch {
    // Ignore restricted autoplay contexts
  }
}
