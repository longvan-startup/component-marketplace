/** Pure track presets, frequency bin resampling, and peak-hold gravity physics. */

export interface SpectrumTrack {
  id: string
  title: string
  artist: string
  bpm: number
  durationSec: number
  notes: readonly number[]
  audioUrl?: string
}

/** Returns a trimmed playable audio URL when present, otherwise undefined. */
export function normalizeAudioUrl(url?: string): string | undefined {
  const trimmed = url?.trim()
  return trimmed ? trimmed : undefined
}

export const DEFAULT_SPECTRUM_TRACKS: readonly SpectrumTrack[] = [
  {
    id: 'late-quartet',
    title: 'Late Quartet in F',
    artist: 'Maren Solberg',
    bpm: 96,
    durationSec: 112,
    notes: [174.61, 220, 261.63, 329.63, 293.66, 261.63, 220, 196],
  },
  {
    id: 'harbor-signal',
    title: 'Harbor Signal',
    artist: 'Tomasz Nowak',
    bpm: 116,
    durationSec: 134,
    notes: [196, 246.94, 293.66, 392, 329.63, 293.66, 246.94, 220],
  },
  {
    id: 'cedar-room',
    title: 'Cedar Room Take',
    artist: 'Hana Takahashi',
    bpm: 84,
    durationSec: 96,
    notes: [220, 261.63, 329.63, 392, 293.66, 349.23, 440, 329.63],
  },
]

export function formatTrackTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds))
  const m = Math.floor(safe / 60)
  const s = safe % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

/** Smoothly animates spectrum bar heights and floating gravity peak-hold caps. */
export function stepSpectrumPhysics(
  targets: readonly number[],
  bars: readonly number[],
  peaks: readonly number[],
  dtSeconds: number,
): { nextBars: number[]; nextPeaks: number[] } {
  const attack = Math.min(1, dtSeconds * 22)
  const release = Math.min(1, dtSeconds * 6.5)
  const peakFall = dtSeconds * 0.42

  const nextBars: number[] = []
  const nextPeaks: number[] = []

  for (let i = 0; i < targets.length; i++) {
    const target = Math.max(0.06, Math.min(1, targets[i] ?? 0.06))
    const cur = bars[i] ?? 0.06
    const nextBar = target > cur ? cur + (target - cur) * attack : cur + (target - cur) * release
    const clampedBar = Math.max(0.06, Math.min(1, nextBar))
    const prevPeak = peaks[i] ?? clampedBar
    const nextPeak = clampedBar >= prevPeak ? clampedBar : Math.max(clampedBar, prevPeak - peakFall)

    nextBars.push(clampedBar)
    nextPeaks.push(nextPeak)
  }

  return { nextBars, nextPeaks }
}

/** Maps raw AnalyserNode frequency bytes [0..255] into N normalized display columns [0.06..1]. */
export function sampleFrequencyBins(bytes: Uint8Array, barCount: number): number[] {
  const count = Math.max(8, Math.min(36, Math.round(barCount)))
  const usable = Math.max(1, Math.floor(bytes.length * 0.72))
  const out: number[] = []
  for (let i = 0; i < count; i++) {
    const idx = Math.min(usable - 1, Math.floor((i / count) * usable))
    const raw = (bytes[idx] ?? 0) / 255
    const shaped = raw ** 0.85 * 0.94 + 0.06
    out.push(Math.max(0.06, Math.min(1, shaped)))
  }
  return out
}

/** Generates a warm sculpted acoustic contour for initial resting display. */
export function buildRestCurve(count: number, expressive: boolean): number[] {
  return Array.from({ length: count }, (_, i) => {
    const t = count > 1 ? i / (count - 1) : 0
    const bassLift = Math.exp(-((t - 0.16) ** 2) / 0.06) * (expressive ? 0.42 : 0.32)
    const midPresence = Math.exp(-((t - 0.48) ** 2) / 0.07) * (expressive ? 0.34 : 0.25)
    const harmonic = Math.abs(Math.sin(i * 0.85 + 0.4)) * (expressive ? 0.16 : 0.11)
    const taper = 1 - t * 0.32
    const val = (0.14 + bassLift + midPresence + harmonic) * taper
    return Math.max(0.08, Math.min(0.86, val))
  })
}

/** Generates a musical spectrum envelope frame when autoplayTick advances. */
export function buildAutoplayCurve(count: number, tick: number): number[] {
  return Array.from({ length: count }, (_, i) => {
    const t = count > 1 ? i / (count - 1) : 0
    const env = 0.78 - t * 0.28 + Math.exp(-((t - 0.24) ** 2) / 0.09) * 0.24
    const pulse = 0.32 + Math.abs(Math.sin(tick * 1.15 + i * 0.44)) * 0.48
    const ripple = Math.abs(Math.cos(tick * 0.62 - i * 0.7)) * 0.18
    return Math.max(0.1, Math.min(0.94, (pulse + ripple) * env))
  })
}
