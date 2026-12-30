/** Pure clamping, acoustic tier, dB scale marks, and LED meter helpers. */

export type VolumeTier = 'muted' | 'low' | 'mid' | 'high' | 'peak'
export type VolumeBarTone = 'emerald' | 'lime' | 'amber' | 'crimson'

export const VOLUME_PRESETS = [0, 35, 70, 100] as const

export interface DbScaleMark {
  id: string
  label: string
  pct: number
  align: 'start' | 'center' | 'end'
}

export const DB_SCALE_MARKS: readonly DbScaleMark[] = [
  { id: 'inf', label: '-∞', pct: 0, align: 'start' },
  { id: 'db12', label: '-12', pct: 25, align: 'center' },
  { id: 'db6', label: '-6', pct: 50, align: 'center' },
  { id: 'db3', label: '-3', pct: 71, align: 'center' },
  { id: 'db0', label: '0 dB', pct: 100, align: 'end' },
]

export function clampVolume(value: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.max(0, Math.min(100, Math.round(value)))
}

export function resolveVolumeTier(volume: number, muted: boolean): VolumeTier {
  const safe = clampVolume(volume)
  if (muted || safe === 0) return 'muted'
  if (safe <= 30) return 'low'
  if (safe <= 68) return 'mid'
  if (safe <= 88) return 'high'
  return 'peak'
}

export function volumeToDecibels(volume: number, muted: boolean): string {
  const safe = clampVolume(volume)
  if (muted || safe === 0) return '-∞ dB'
  const db = 20 * Math.log10(safe / 100)
  return `${db >= -0.05 ? '0.0' : db.toFixed(1)} dB`
}

export interface VolumeBarSpec {
  id: string
  index: number
  active: boolean
  tone: VolumeBarTone
  heightPct: number
}

export function buildVolumeBars(volume: number, muted: boolean, count: number): VolumeBarSpec[] {
  const safeCount = Math.max(12, Math.min(36, Math.round(count)))
  const effective = muted ? 0 : clampVolume(volume)
  const litCount = Math.round((effective / 100) * safeCount)

  return Array.from({ length: safeCount }, (_, index) => {
    const ratio = (index + 1) / safeCount
    const tone: VolumeBarTone =
      ratio <= 0.45 ? 'emerald' : ratio <= 0.72 ? 'lime' : ratio <= 0.88 ? 'amber' : 'crimson'
    const heightPct = Math.round(34 + ratio * 66)
    return {
      id: `led-${index}`,
      index,
      active: index < litCount,
      tone,
      heightPct,
    }
  })
}
