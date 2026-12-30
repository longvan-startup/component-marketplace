/** Bilingual label defaults for StudioEqMixer. */

export interface StudioEqLabels {
  stageLabel: string
  heading: string
  playTest: string
  stopTest: string
  presetFlat: string
  presetBass: string
  presetVocal: string
  presetLofi: string
  presetClub: string
  hint: string
}

export const DEFAULT_STUDIO_EQ_LABELS: StudioEqLabels = {
  stageLabel: '5-band parametric studio equalizer with live filter shaping',
  heading: 'Parametric EQ',
  playTest: 'Play test',
  stopTest: 'Stop test',
  presetFlat: 'Flat',
  presetBass: 'Bass',
  presetVocal: 'Vocal',
  presetLofi: 'Lo-Fi',
  presetClub: 'Club',
  hint: 'Drag any calibrated fader (-12dB to +12dB) or pick a preset',
}
