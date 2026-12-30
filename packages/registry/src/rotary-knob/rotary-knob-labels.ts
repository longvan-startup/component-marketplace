export interface RotaryKnobLabels {
  stageLabel: string
  dialLabel: string
  chGain: string
  chFilter: string
  chTempo: string
  stepLabel: string
  stopsLabel: string
  memoryLabel: string
}

export const DEFAULT_ROTARY_LABELS: RotaryKnobLabels = {
  stageLabel: 'Preamp rotary attenuator',
  dialLabel: 'Detented rotary attenuator dial',
  chGain: 'Gain',
  chFilter: 'Filter',
  chTempo: 'Tempo',
  stepLabel: 'Detent',
  stopsLabel: 'Quick detent stops',
  memoryLabel: 'Channel memory',
}
