import type { PixelRipplePalette } from './ripple-grid-math'

export interface PaletteTone {
  bg: string
  idle: string
  idleEdge: string
  rgb: string
  coreRgb: string
  swatch: string
  halo: string
}

export const PALETTE_ORDER: readonly PixelRipplePalette[] = [
  'emerald',
  'sunset',
  'cyber',
  'mono',
] as const

const DARK_PALETTES: Record<PixelRipplePalette, PaletteTone> = {
  emerald: {
    bg: '#0d1117',
    idle: '#18202c',
    idleEdge: 'rgba(34, 197, 94, 0.09)',
    rgb: '34, 197, 94',
    coreRgb: '187, 247, 208',
    swatch: '#22c55e',
    halo: 'rgba(34, 197, 94, 0.24)',
  },
  sunset: {
    bg: '#0d1117',
    idle: '#1c1d26',
    idleEdge: 'rgba(245, 158, 11, 0.09)',
    rgb: '245, 158, 11',
    coreRgb: '254, 243, 199',
    swatch: '#f59e0b',
    halo: 'rgba(245, 158, 11, 0.24)',
  },
  cyber: {
    bg: '#0d1117',
    idle: '#16202d',
    idleEdge: 'rgba(56, 189, 248, 0.1)',
    rgb: '56, 189, 248',
    coreRgb: '224, 242, 254',
    swatch: '#38bdf8',
    halo: 'rgba(56, 189, 248, 0.24)',
  },
  mono: {
    bg: '#0d1117',
    idle: '#1f2937',
    idleEdge: 'rgba(203, 213, 225, 0.09)',
    rgb: '148, 163, 184',
    coreRgb: '241, 245, 249',
    swatch: '#94a3b8',
    halo: 'rgba(203, 213, 225, 0.22)',
  },
}

const LIGHT_PALETTES: Record<PixelRipplePalette, PaletteTone> = {
  emerald: {
    bg: '#edf2f4',
    idle: '#dde5e8',
    idleEdge: 'rgba(21, 128, 61, 0.1)',
    rgb: '22, 163, 74',
    coreRgb: '220, 252, 231',
    swatch: '#15803d',
    halo: 'rgba(22, 163, 74, 0.2)',
  },
  sunset: {
    bg: '#f2f0ec',
    idle: '#e4dfd7',
    idleEdge: 'rgba(180, 83, 9, 0.1)',
    rgb: '217, 119, 6',
    coreRgb: '254, 243, 199',
    swatch: '#b45309',
    halo: 'rgba(217, 119, 6, 0.2)',
  },
  cyber: {
    bg: '#edf2f7',
    idle: '#dbe4ee',
    idleEdge: 'rgba(3, 105, 161, 0.1)',
    rgb: '2, 132, 199',
    coreRgb: '224, 242, 254',
    swatch: '#0369a1',
    halo: 'rgba(2, 132, 199, 0.2)',
  },
  mono: {
    bg: '#eef0f3',
    idle: '#dde1e7',
    idleEdge: 'rgba(30, 41, 59, 0.1)',
    rgb: '51, 65, 85',
    coreRgb: '226, 232, 240',
    swatch: '#1e293b',
    halo: 'rgba(51, 65, 85, 0.16)',
  },
}

export function resolvePaletteTone(palette: PixelRipplePalette, isLight: boolean): PaletteTone {
  const table = isLight ? LIGHT_PALETTES : DARK_PALETTES
  return table[palette] ?? table.emerald
}
