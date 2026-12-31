export interface RotaryKnobLabels {
  stageLabel: string
  dialLabel: string
  chGain: string
  chFilter: string
  chTempo: string
}

export const DEFAULT_ROTARY_LABELS: RotaryKnobLabels = {
  stageLabel: 'Detented rotary attenuator',
  dialLabel: 'Rotate to adjust value',
  chGain: 'Gain',
  chFilter: 'Filter',
  chTempo: 'Tempo',
}
