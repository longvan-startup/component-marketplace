/** Components that play their own sound; the background music pauses for them. */

export const AUDIO_DEMO_SLUGS = new Set([
  'vinyl-sleeve',
  'rotary-knob',
  'tactile-controls',
  'hold-to-confirm',
  'kinetic-otp-vault',
  'spring-file-stack',
  'vernier-ruler',
  'sculpted-buttons',
  'tactile-volume-slider',
  'studio-eq-mixer',
  'spectrum-audio-player',
])

export function isAudioDemoSlug(slug: string): boolean {
  return AUDIO_DEMO_SLUGS.has(slug)
}
