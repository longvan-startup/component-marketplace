/**
 * Cheerful G-major kalimba/marimba lounge score and audio-component ducking map.
 * Uses sunny major-9th and 6/9 voicings at ~105 BPM so background audio feels
 * light, bright, and welcoming rather than heavy or melancholy.
 */

export const AUDIO_DEMO_SLUGS = new Set([
  'vinyl-sleeve',
  'rotary-knob',
  'tactile-controls',
  'hold-to-confirm',
  'kinetic-otp-vault',
  'spring-file-stack',
  'vernier-ruler',
  'sculpted-buttons',
])

export function isAudioDemoSlug(slug: string): boolean {
  return AUDIO_DEMO_SLUGS.has(slug)
}

export interface AmbientBar {
  bass: number
  pad: readonly number[]
  plucks: readonly (number | null)[]
}

/** 8 eighth-note steps per bar at ~105 BPM (Gmaj9 -> Em9 -> Cmaj9 -> D6/9). */
export const AMBIENT_STEP_MS = 285
export const AMBIENT_STEPS_PER_BAR = 8
export const AMBIENT_MASTER_VOLUME = 0.065

export const AMBIENT_BARS: readonly AmbientBar[] = [
  {
    bass: 196.0,
    pad: [392.0, 493.88, 587.33, 739.99],
    plucks: [392.0, 493.88, 587.33, 739.99, 880.0, 739.99, 587.33, null],
  },
  {
    bass: 164.81,
    pad: [329.63, 493.88, 587.33, 739.99],
    plucks: [493.88, 587.33, 739.99, 987.77, 880.0, 739.99, 587.33, null],
  },
  {
    bass: 130.81,
    pad: [329.63, 392.0, 493.88, 587.33],
    plucks: [523.25, 659.25, 783.99, 987.77, 783.99, 659.25, 587.33, 659.25],
  },
  {
    bass: 146.83,
    pad: [369.99, 440.0, 493.88, 659.25],
    plucks: [587.33, 739.99, 880.0, 1174.66, 987.77, 880.0, 739.99, null],
  },
]
