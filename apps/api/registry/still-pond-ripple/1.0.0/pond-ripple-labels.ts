export interface PondRippleLabels {
  stageLabel: string
  dropBtn: string
  rainOn: string
  rainOff: string
  clearBtn: string
  hint: string
}

export const DEFAULT_POND_RIPPLE_LABELS: PondRippleLabels = {
  stageLabel: 'Realistic still pond water surface with physical wave refraction',
  dropBtn: 'Drop water',
  rainOn: 'Light rain: On',
  rainOff: 'Light rain: Off',
  clearBtn: 'Calm surface',
  hint: 'Tap or drag across the pond to cast refracted ripples and specular caustics',
}

export const pondChipClass = (active: boolean): string =>
  `cursor-pointer whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium transition-[background-color,transform] duration-150 active:scale-[0.96] ${
    active
      ? 'border-[#bae6fd] bg-[#bae6fd] text-[#08131b]'
      : 'border-white/15 bg-white/[0.05] text-[#c7d5df] hover:bg-white/[0.11] hover:text-white'
  }`
