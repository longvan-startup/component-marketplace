/** Pure clamping, acoustic tier, and segmented bar metering helpers for TactileVolumeSlider. */

export type VolumeTier = 'muted' | 'low' | 'mid' | 'high' | 'peak'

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
  index: number
  active: boolean
  tone: 'emerald' | 'violet' | 'amber' | 'rose'
  heightPct: number
}

export function buildVolumeBars(volume: number, muted: boolean, count: number): VolumeBarSpec[] {
  const safeCount = Math.max(12, Math.min(36, Math.round(count)))
  const effective = muted ? 0 : clampVolume(volume)
  const litCount = Math.round((effective / 100) * safeCount)

  return Array.from({ length: safeCount }, (_, index) => {
    const ratio = (index + 1) / safeCount
    const tone: VolumeBarSpec['tone'] =
      ratio <= 0.45 ? 'emerald' : ratio <= 0.78 ? 'violet' : ratio <= 0.9 ? 'amber' : 'rose'
    const heightPct = Math.round(38 + ratio * 62)
    return {
      index,
      active: index < litCount,
      tone,
      heightPct,
    }
  })
}
