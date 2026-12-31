export interface PondRippleLabels {
  stageLabel: string
  dropBtn: string
  rainOn: string
  rainOff: string
  clearBtn: string
  hint: string
}

export const DEFAULT_POND_RIPPLE_LABELS: PondRippleLabels = {
  stageLabel: 'Japanese stone-garden reflection pool with interactive water ripples',
  dropBtn: 'Drop',
  rainOn: 'Raining',
  rainOff: 'Rain',
  clearBtn: 'Calm surface',
  hint: 'Tap or drag across the pond to cast refracted ripples',
}

export const pondChipClass = (active: boolean, light = false): string =>
  `spr-btn${active ? ' spr-btn-active' : ''}${light ? ' spr-btn-light' : ''}`
