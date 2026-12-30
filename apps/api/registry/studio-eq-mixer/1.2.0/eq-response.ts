/**
 * Parametric biquad magnitude response curve math calibrated to the 5 EQ bands.
 * Aligns 60Hz, 250Hz, 1kHz, 4kHz, and 16kHz directly above the 5 fader columns.
 */
import { clampGainDb, EQ_BANDS, type EqBandSpec } from './eq-logic'

export const EQ_SCOPE_WIDTH = 500
export const EQ_SCOPE_HEIGHT = 124
export const EQ_SCOPE_MID_Y = 62
export const EQ_DB_SPAN = 14
export const LOG_MIN_HZ = 30
export const LOG_MAX_HZ = 32000
const MASTERING_FS = 96000

export const EQ_BAND_FILTER_TAGS: readonly string[] = [
  'Low shelf',
  'Bell',
  'Bell',
  'Bell',
  'High shelf',
]

export const EQ_DB_TICKS: readonly number[] = [12, 6, 0, -6, -12]

export const EQ_FREQ_AXIS_TICKS: readonly { label: string; hz: number }[] = [
  { label: '60', hz: 60 },
  { label: '250', hz: 250 },
  { label: '1k', hz: 1000 },
  { label: '4k', hz: 4000 },
  { label: '16k', hz: 16000 },
]

export function freqToScopeX(hz: number): number {
  const safe = Math.max(LOG_MIN_HZ, Math.min(LOG_MAX_HZ, hz))
  const ratio = Math.log(safe / LOG_MIN_HZ) / Math.log(LOG_MAX_HZ / LOG_MIN_HZ)
  return Number((ratio * EQ_SCOPE_WIDTH).toFixed(2))
}

export function dbToScopeY(db: number): number {
  const clamped = Math.max(-EQ_DB_SPAN, Math.min(EQ_DB_SPAN, db))
  const norm = clamped / EQ_DB_SPAN
  return Number((EQ_SCOPE_MID_Y - norm * (EQ_SCOPE_MID_Y - 6)).toFixed(2))
}

export function bandMagnitudeDb(
  band: EqBandSpec,
  gainDb: number,
  qFactor: number,
  freqHz: number,
): number {
  if (Math.abs(gainDb) < 0.01) return 0
  const omega = (2 * Math.PI * Math.min(freqHz, MASTERING_FS * 0.45)) / MASTERING_FS
  const cosw = Math.cos(omega)
  const sinw = Math.sin(omega)
  const amp = 10 ** (gainDb / 40)
  const safeQ = Math.max(0.4, Math.min(4, qFactor))

  let b0 = 1
  let b1 = 0
  let b2 = 0
  let a0 = 1
  let a1 = 0
  let a2 = 0

  if (band.type === 'peaking') {
    const alpha = sinw / (2 * safeQ)
    b0 = 1 + alpha * amp
    b1 = -2 * cosw
    b2 = 1 - alpha * amp
    a0 = 1 + alpha / amp
    a1 = -2 * cosw
    a2 = 1 - alpha / amp
  } else {
    const alpha = (sinw / 2) * Math.SQRT2
    const beta = 2 * Math.sqrt(amp) * alpha
    if (band.type === 'lowshelf') {
      b0 = amp * (amp + 1 - (amp - 1) * cosw + beta)
      b1 = 2 * amp * (amp - 1 - (amp + 1) * cosw)
      b2 = amp * (amp + 1 - (amp - 1) * cosw - beta)
      a0 = amp + 1 + (amp - 1) * cosw + beta
      a1 = -2 * (amp - 1 + (amp + 1) * cosw)
      a2 = amp + 1 + (amp - 1) * cosw - beta
    } else {
      b0 = amp * (amp + 1 + (amp - 1) * cosw + beta)
      b1 = -2 * amp * (amp - 1 + (amp + 1) * cosw)
      b2 = amp * (amp + 1 + (amp - 1) * cosw - beta)
      a0 = amp + 1 - (amp - 1) * cosw + beta
      a1 = 2 * (amp - 1 - (amp + 1) * cosw)
      a2 = amp + 1 - (amp - 1) * cosw - beta
    }
  }

  const cos2 = Math.cos(2 * omega)
  const sin2 = Math.sin(2 * omega)
  const nr = b0 + b1 * cosw + b2 * cos2
  const ni = -(b1 * sinw + b2 * sin2)
  const dr = a0 + a1 * cosw + a2 * cos2
  const di = -(a1 * sinw + a2 * sin2)
  const magSq = (nr * nr + ni * ni) / Math.max(1e-18, dr * dr + di * di)
  return 10 * Math.log10(Math.max(1e-12, magSq))
}

export interface BiquadCurvePaths {
  linePath: string
  areaPath: string
  nodes: { id: string; label: string; x: number; y: number; gain: number }[]
}

export function buildBiquadCurvePaths(
  gains: readonly number[],
  qFactor: number,
  samples = 96,
): BiquadCurvePaths {
  const pts: string[] = []
  const logRatio = Math.log(LOG_MAX_HZ / LOG_MIN_HZ)

  for (let i = 0; i <= samples; i++) {
    const t = i / samples
    const hz = LOG_MIN_HZ * Math.exp(t * logRatio)
    let totalDb = 0
    for (let b = 0; b < EQ_BANDS.length; b++) {
      const band = EQ_BANDS[b]
      if (!band) continue
      totalDb += bandMagnitudeDb(band, clampGainDb(gains[b] ?? 0), qFactor, hz)
    }
    const x = Number((t * EQ_SCOPE_WIDTH).toFixed(2))
    const y = dbToScopeY(totalDb)
    pts.push(`${i === 0 ? 'M' : 'L'} ${x} ${y}`)
  }

  const linePath = pts.join(' ')
  const areaPath = `${linePath} L ${EQ_SCOPE_WIDTH} ${EQ_SCOPE_MID_Y} L 0 ${EQ_SCOPE_MID_Y} Z`

  const nodes = EQ_BANDS.map((band, idx) => {
    const gain = clampGainDb(gains[idx] ?? 0)
    return {
      id: band.id,
      label: band.label,
      x: freqToScopeX(band.frequency),
      y: dbToScopeY(gain),
      gain,
    }
  })

  return { linePath, areaPath, nodes }
}
