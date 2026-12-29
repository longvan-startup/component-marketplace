/** Bilingual label defaults for TactileVolumeSlider. */

export interface TactileVolumeLabels {
  stageLabel: string
  heading: string
  muteToggle: string
  unmuteToggle: string
  maxButton: string
  monitorOn: string
  monitorOff: string
  mutedBadge: string
  sliderAria: string
  hint: string
}

export const DEFAULT_VOLUME_LABELS: TactileVolumeLabels = {
  stageLabel: 'Tactile volume slider with live acoustic metering',
  heading: 'OUTPUT VOLUME',
  muteToggle: 'Mute audio',
  unmuteToggle: 'Unmute audio',
  maxButton: 'Set volume to 100%',
  monitorOn: 'Test tone: On',
  monitorOff: 'Test tone: Off',
  mutedBadge: 'MUTED',
  sliderAria: 'Master output volume',
  hint: 'Drag the bar, scroll wheel, or press Left and Right arrow keys',
}
