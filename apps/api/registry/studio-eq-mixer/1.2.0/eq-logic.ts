/** Pure 5-band graphic equalizer presets, clamping, and SVG response curve math. */

export type EqPresetId = 'flat' | 'bass' | 'vocal' | 'lofi' | 'club'

export interface EqBandSpec {
  id: string
  label: string
  frequency: number
  type: BiquadFilterType
}

export const EQ_BANDS: readonly EqBandSpec[] = [
  { id: 'sub', label: '60Hz', frequency: 60, type: 'lowshelf' },
  { id: 'low', label: '250Hz', frequency: 250, type: 'peaking' },
  { id: 'mid', label: '1kHz', frequency: 1000, type: 'peaking' },
  { id: 'high', label: '4kHz', frequency: 4000, type: 'peaking' },
  { id: 'air', label: '16kHz', frequency: 16000, type: 'highshelf' },
]

export const EQ_PRESETS: Record<EqPresetId, readonly [number, number, number, number, number]> = {
  flat: [0, 0, 0, 0, 0],
  bass: [9, 5, -1, 1, 2],
  vocal: [-3, 1, 6, 5, 1],
  lofi: [4, 2, -2, -6, -9],
  club: [8, 3, -2, 4, 7],
}

export function clampGainDb(value: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.max(-12, Math.min(12, Math.round(value)))
}

export function formatGainDb(gain: number): string {
  const safe = clampGainDb(gain)
  return `${safe > 0 ? '+' : ''}${safe}dB`
}

export interface EqCurveGeometry {
  points: { x: number; y: number }[]
  linePath: string
  areaPath: string
}

/** Builds smooth cubic-bezier SVG paths for the 5-band EQ curve inside a 500x92 viewBox. */
export function buildEqCurveGeometry(gains: readonly number[]): EqCurveGeometry {
  const points = EQ_BANDS.map((_, i) => {
    const g = clampGainDb(gains[i] ?? 0)
    return {
      x: 40 + i * 105,
      y: Number((46 - (g / 12) * 32).toFixed(2)),
    }
  })
  const first = points[0] ?? { x: 40, y: 46 }
  const last = points[points.length - 1] ?? { x: 460, y: 46 }

  let d = `M 0 ${first.y} L ${first.x} ${first.y}`
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i]
    const b = points[i + 1]
    if (!a || !b) continue
    const mx = Number(((a.x + b.x) / 2).toFixed(2))
    d += ` C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x} ${b.y}`
  }
  d += ` L 500 ${last.y}`

  return {
    points,
    linePath: d,
    areaPath: `${d} L 500 92 L 0 92 Z`,
  }
}
