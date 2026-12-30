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
  stageLabel: '5-band studio graphic equalizer with live Web Audio filters',
  heading: '5-BAND STUDIO EQ',
  playTest: 'Play EQ test',
  stopTest: 'Stop EQ test',
  presetFlat: 'Flat',
  presetBass: 'Bass Boost',
  presetVocal: 'Vocal',
  presetLofi: 'Lo-Fi',
  presetClub: 'Club',
  hint: 'Drag any vertical fader (-12dB to +12dB) or pick a preset to shape live audio',
}
