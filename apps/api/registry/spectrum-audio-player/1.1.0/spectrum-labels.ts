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
  stageLabel: 'Music player with real-time vertical audio spectrum bars',
  heading: 'LIVE SPECTRUM DECK',
  play: 'Play track',
  pause: 'Pause track',
  prevTrack: 'Previous track',
  nextTrack: 'Next track',
  liveBadge: 'LIVE FFT',
  idleBadge: 'PAUSED',
  hint: 'Press Play to drive the 24 real-time FFT spectrum columns with Web Audio',
}
