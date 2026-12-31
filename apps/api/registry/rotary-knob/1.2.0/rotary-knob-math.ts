/** Pure geometry, detent quantization, channel readouts, and tactile click feedback. */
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
  const deg = (Math.atan2(dx, -dy) * 180) / Math.PI
  if (deg < MIN_ANGLE_DEG || deg > MAX_ANGLE_DEG) {
    return prevNorm >= 0.5 ? 1 : 0
  }
  const raw = (deg - MIN_ANGLE_DEG) / SWEEP_DEG
  if (prevNorm > 0.85 && raw < 0.2) return 1
  if (prevNorm < 0.15 && raw > 0.8) return 0
  return Math.max(0, Math.min(1, raw))
}

/** Formats calibrated hardware readouts per memory channel. */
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

/** Splits a formatted readout into numeric value and unit suffix for typographic hierarchy. */
export function splitReadoutParts(readout: string): { value: string; unit: string } {
  const idx = readout.indexOf(' ')
  if (idx === -1) return { value: readout, unit: '' }
  return {
    value: readout.slice(0, idx),
    unit: readout.slice(idx + 1),
  }
}

export const DIAL_CX = 120
export const DIAL_CY = 120
export const DIAL_TRACK_R = 86
export const DIAL_NUM_R = 112

export const DIAL_SCALE_NUMS = [
  { text: '0', deg: MIN_ANGLE_DEG },
  { text: '50', deg: 0 },
  { text: '100', deg: MAX_ANGLE_DEG },
] as const

/** Converts polar angle (0° at 12 o'clock) to SVG Cartesian coordinates. */
export function polarToSvg(radius: number, deg: number): { x: number; y: number } {
  const rad = ((deg - 90) * Math.PI) / 180
  return { x: DIAL_CX + Math.cos(rad) * radius, y: DIAL_CY + Math.sin(rad) * radius }
}

/** Builds an SVG arc path string between two dial angles. */
export function describeDialArc(radius: number, startDeg: number, endDeg: number): string {
  const span = endDeg - startDeg
  if (span <= 0.25) return ''
  const s = polarToSvg(radius, startDeg)
  const e = polarToSvg(radius, endDeg)
  const largeArc = span > 180 ? 1 : 0
  return `M ${s.x.toFixed(2)} ${s.y.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 1 ${e.x.toFixed(2)} ${e.y.toFixed(2)}`
}

/** Generates calibrated radial tick descriptors matching the active detent count. */
export function buildDialTicks(detents: number, norm: number) {
  const count = Math.max(8, Math.min(36, Math.round(detents)))
  const halfStep = 0.5 / count
  return Array.from({ length: count + 1 }, (_, i) => {
    const frac = i / count
    const deg = MIN_ANGLE_DEG + frac * SWEEP_DEG
    const isCardinal = i === 0 || i === count || Math.abs(frac - 0.5) < halfStep
    const isQuarter = Math.abs(frac - 0.25) < halfStep || Math.abs(frac - 0.75) < halfStep
    const major = isCardinal || isQuarter
    const rIn = isCardinal ? 87.5 : major ? 89 : 93
    const p1 = polarToSvg(rIn, deg)
    const p2 = polarToSvg(100, deg)
    return {
      key: `tick-${deg.toFixed(2)}`,
      x1: p1.x,
      y1: p1.y,
      x2: p2.x,
      y2: p2.y,
      major,
      active: Math.abs(frac - norm) < halfStep,
      lit: frac < norm + 0.001,
    }
  })
}

/** Triggers a subtle acoustic detent tick (plus heavier end-stop thud) on user adjustment. */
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
    const baseHz = isEndStop ? 240 : 680 + ratio * 680
    osc.type = isEndStop ? 'triangle' : 'sine'
    osc.frequency.setValueAtTime(baseHz, now)
    osc.frequency.exponentialRampToValueAtTime(Math.max(105, baseHz * 0.4), now + 0.016)
    gain.gain.setValueAtTime(isEndStop ? 0.09 : 0.045, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (isEndStop ? 0.03 : 0.016))
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.034)
  } catch {
    // Ignore restricted autoplay contexts
  }
}
