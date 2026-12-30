export interface RotaryKnobLabels {
  stageLabel: string
  heading: string
  dialLabel: string
  soundOn: string
  soundOff: string
  chGain: string
  chFilter: string
  chTempo: string
  stepLabel: string
  hint: string
}

export const DEFAULT_ROTARY_LABELS: RotaryKnobLabels = {
  stageLabel: 'Mechanical rotary detent knob',
  heading: 'LV-01 · ROTARY DETENT KNOB',
  dialLabel: 'Rotary parameter dial',
  soundOn: 'Detent tick: On',
  soundOff: 'Detent tick: Off',
  chGain: 'Gain (dB)',
  chFilter: 'Filter (Hz)',
  chTempo: 'Tempo (BPM)',
  stepLabel: 'DETENT STEP',
  hint: 'Twist around the dial, scroll wheel, or press arrow keys',
}
