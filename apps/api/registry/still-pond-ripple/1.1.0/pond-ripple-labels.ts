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

export const pondChipClass = (active: boolean, light = false): string =>
  `cursor-pointer whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium transition-[background-color,transform] duration-150 active:scale-[0.96] ${
    active
      ? light
        ? 'border-[#0f2937] bg-[#0f2937] text-white'
        : 'border-[#bae6fd] bg-[#bae6fd] text-[#08131b]'
      : light
        ? 'border-black/12 bg-black/[0.04] text-[#35505e] hover:bg-black/[0.08] hover:text-[#0f2937]'
        : 'border-white/15 bg-white/[0.05] text-[#c7d5df] hover:bg-white/[0.11] hover:text-white'
  }`
