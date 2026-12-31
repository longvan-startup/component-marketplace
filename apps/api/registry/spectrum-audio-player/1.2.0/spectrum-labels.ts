/** Bilingual label defaults for AudioSpectrumPlayer. */

export interface SpectrumPlayerLabels {
  stageLabel: string
  heading: string
  play: string
  pause: string
  prevTrack: string
  nextTrack: string
  liveBadge: string
  idleBadge: string
  hint: string
}

export const DEFAULT_SPECTRUM_LABELS: SpectrumPlayerLabels = {
  stageLabel: 'Desktop audio player with 24-band spectrum analyzer',
  heading: 'Spectrum deck',
  play: 'Play track',
  pause: 'Pause track',
  prevTrack: 'Previous track',
  nextTrack: 'Next track',
  liveBadge: 'Playing',
  idleBadge: 'Standby',
  hint: '',
}
