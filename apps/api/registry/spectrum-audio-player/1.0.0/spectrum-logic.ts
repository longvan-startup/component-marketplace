/** Pure track presets, FFT bin resampling, and peak-hold gravity physics for AudioSpectrumPlayer. */

export interface SpectrumTrack {
  id: string
  title: string
  artist: string
  bpm: number
  durationSec: number
  notes: readonly number[]
}

export const DEFAULT_SPECTRUM_TRACKS: readonly SpectrumTrack[] = [
  {
    id: 'midnight-tape',
    title: 'Midnight Analog Tape',
    artist: 'Luva Sound Lab',
    bpm: 98,
    durationSec: 112,
    notes: [220, 261.63, 329.63, 392, 293.66, 349.23, 440, 329.63],
  },
  {
    id: 'neon-horizon',
    title: 'Neon Horizon Drive',
    artist: 'Luva Synth Collective',
    bpm: 118,
    durationSec: 134,
    notes: [196, 246.94, 293.66, 392, 329.63, 293.66, 246.94, 220],
  },
  {
    id: 'velvet-lofi',
    title: 'Velvet Rain Study',
    artist: 'Studio 04',
    bpm: 86,
    durationSec: 96,
    notes: [174.61, 220, 261.63, 329.63, 293.66, 261.63, 220, 196],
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
