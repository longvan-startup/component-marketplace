/** Four distinct musical genres & instruments for VinylSleevePlayer + RPM coupling. */
import type { VinylAlbum } from './vinyl-sleeve-data'

export type VinylArtId = VinylAlbum['art']
export type VinylTrackStyle = 'koto' | 'synth' | 'jazz' | 'citypop'

export interface VinylTrackSpec {
  style: VinylTrackStyle
  bpm: number
  cutoffHz: number
  chords: readonly (readonly number[])[]
  bass: readonly (number | null)[]
  melody: readonly (number | null)[]
  compSteps: readonly number[]
}

/** Converts MIDI note + turntable RPM (33 base) into an analog-pitched frequency. */
export function midiToVinylHz(midi: number, rpm: number): number {
  const safeRpm = Math.max(18, Math.min(90, rpm))
  const pitchFactor = (safeRpm / 33) ** 0.45
  return 440 * 2 ** ((midi - 69) / 12) * pitchFactor
}

/** Returns 8th-note step interval in ms scaled by current RPM. */
export function stepDurationMs(bpm: number, rpm: number): number {
  const rate = Math.max(0.55, Math.min(2.2, rpm / 33))
  return Math.round(60_000 / bpm / 2 / rate)
}

export const VINYL_TRACKS: Record<VinylArtId, VinylTrackSpec> = {
  // 1. Kyoto Rain Study (1979) — Japanese Hirajoshi Koto plucks + meditative sub drone
  kyoto: {
    style: 'koto',
    bpm: 74,
    cutoffHz: 2100,
    chords: [
      [41, 48, 53], // F drone
      [44, 51, 56], // Ab drone
      [49, 56, 61], // Db drone
      [48, 55, 60], // C drone
    ],
    bass: [41, null, null, null, null, null, 44, null, 49, null, null, null, 48, null, null, null],
    melody: [77, null, 72, 73, null, 68, null, 72, 77, 80, null, 73, 72, null, 68, null],
    compSteps: [0, 8],
  },
  // 2. Concrete Light (1984) — Driving 80s Berlin sawtooth bass + hypnotic sequencer
  concrete: {
    style: 'synth',
    bpm: 118,
    cutoffHz: 1320,
    chords: [
      [48, 55, 63], // Cm
      [44, 51, 60], // Ab
      [41, 48, 56], // Fm
      [43, 50, 58], // Gm
    ],
    bass: [36, 36, 48, 36, 32, 32, 44, 32, 29, 29, 41, 29, 31, 31, 43, 31],
    melody: [60, 63, 67, 72, 60, 63, 68, 72, 60, 65, 68, 72, 62, 67, 70, 74],
    compSteps: [0, 4, 8, 12],
  },
  // 3. Zurich Grid 04 (1968) — Swiss Lounge Jazz: walking upright bass + Rhodes + brush snare
  zurich: {
    style: 'jazz',
    bpm: 96,
    cutoffHz: 1620,
    chords: [
      [50, 57, 61, 64], // Dmaj9
      [47, 54, 57, 62], // Bm7
      [43, 50, 54, 59], // Gmaj7
      [45, 52, 55, 61], // A13
    ],
    bass: [38, null, 42, null, 45, null, 49, null, 47, null, 43, null, 45, null, 40, null],
    melody: [74, null, null, 73, null, 69, 71, null, 74, null, 76, null, 73, null, 69, null],
    compSteps: [0, 3, 6, 8, 11, 14],
  },
  // 4. Pacific Mist (1991) — Sunlit City-Pop: octave slap bass + glassy DX7 electric piano + clap
  pacific: {
    style: 'citypop',
    bpm: 112,
    cutoffHz: 2550,
    chords: [
      [51, 58, 62, 65], // Ebmaj9
      [53, 60, 63, 67], // Fm9
      [55, 62, 65, 70], // Gm7
      [44, 51, 55, 58], // Abmaj9
    ],
    bass: [39, null, 51, 39, 41, null, 53, 41, 43, null, 55, 43, 44, 46, 51, null],
    melody: [75, 79, null, 77, 75, null, 74, 75, 79, null, 82, 79, 77, null, 75, null],
    compSteps: [0, 2, 6, 8, 10, 14],
  },
}
