/** Bilingual label defaults for TactileVolumeSlider. */

export interface TactileVolumeLabels {
  stageLabel: string
  muteToggle: string
  unmuteToggle: string
  maxButton: string
  monitorOn: string
  monitorOff: string
  mutedBadge: string
  sliderAria: string
  presetAria: string
  heading?: string
  hint?: string
}

export const DEFAULT_VOLUME_LABELS: TactileVolumeLabels = {
  stageLabel: 'Studio monitor volume attenuator',
  muteToggle: 'Mute audio',
  unmuteToggle: 'Unmute audio',
  maxButton: 'Set volume to 100%',
  monitorOn: 'Stop reference tone',
  monitorOff: 'Play reference tone',
  mutedBadge: 'Muted',
  sliderAria: 'Master output volume',
  presetAria: 'Set volume to {value}%',
}
