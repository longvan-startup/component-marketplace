export type EarthPalette = 'gold' | 'violet' | 'earth'

export interface EarthPaletteTokens {
  swatch: string
  rim: string
  glow: string
  bodyTop: string
  bodyMid: string
  bodyEdge: string
  graticule: string
  tick: string
  tickMajor: string
  star: [number, number, number]
  ocean: [number, number, number]
  landHi: [number, number, number]
  landLo: [number, number, number]
  beacon: string
  beaconHalo: string
}

export const DARK_EARTH_PALETTES: Record<EarthPalette, EarthPaletteTokens> = {
  gold: {
    swatch: '#f5d07a',
    rim: 'rgba(245, 208, 122, 0.36)',
    glow: 'rgba(245, 208, 122, 0.14)',
    bodyTop: '#1c2430',
    bodyMid: '#0e131b',
    bodyEdge: '#070a0e',
    graticule: 'rgba(245, 208, 122, 0.09)',
    tick: 'rgba(244, 244, 245, 0.18)',
    tickMajor: 'rgba(245, 208, 122, 0.56)',
    star: [244, 244, 245],
    ocean: [76, 98, 126],
    landHi: [252, 224, 146],
    landLo: [204, 150, 66],
    beacon: '#f4f4f5',
    beaconHalo: 'rgba(245, 208, 122, 0.42)',
  },
  earth: {
    swatch: '#38bdf8',
    rim: 'rgba(56, 189, 248, 0.4)',
    glow: 'rgba(56, 189, 248, 0.15)',
    bodyTop: '#192638',
    bodyMid: '#0c1420',
    bodyEdge: '#060a10',
    graticule: 'rgba(56, 189, 248, 0.1)',
    tick: 'rgba(244, 244, 245, 0.18)',
    tickMajor: 'rgba(56, 189, 248, 0.58)',
    star: [226, 238, 250],
    ocean: [44, 126, 186],
    landHi: [130, 222, 164],
    landLo: [216, 182, 118],
    beacon: '#f5d07a',
    beaconHalo: 'rgba(56, 189, 248, 0.45)',
  },
  violet: {
    swatch: '#c99be8',
    rim: 'rgba(201, 155, 232, 0.36)',
    glow: 'rgba(168, 118, 202, 0.15)',
    bodyTop: '#211c30',
    bodyMid: '#100e19',
    bodyEdge: '#08070d',
    graticule: 'rgba(201, 155, 232, 0.09)',
    tick: 'rgba(244, 244, 245, 0.18)',
    tickMajor: 'rgba(201, 155, 232, 0.56)',
    star: [238, 232, 248],
    ocean: [82, 92, 122],
    landHi: [242, 224, 252],
    landLo: [176, 124, 208],
    beacon: '#f5d07a',
    beaconHalo: 'rgba(201, 155, 232, 0.44)',
  },
}

export const LIGHT_EARTH_PALETTES: Record<EarthPalette, EarthPaletteTokens> = {
  gold: {
    swatch: '#b67b1d',
    rim: 'rgba(166, 110, 24, 0.34)',
    glow: 'rgba(182, 123, 29, 0.09)',
    bodyTop: '#ffffff',
    bodyMid: '#eeeae0',
    bodyEdge: '#d9d2c4',
    graticule: 'rgba(20, 27, 38, 0.11)',
    tick: 'rgba(20, 27, 38, 0.18)',
    tickMajor: 'rgba(154, 100, 20, 0.62)',
    star: [20, 27, 38],
    ocean: [148, 162, 178],
    landHi: [132, 82, 16],
    landLo: [184, 126, 42],
    beacon: '#7c2d12',
    beaconHalo: 'rgba(154, 100, 20, 0.32)',
  },
  earth: {
    swatch: '#0284c7',
    rim: 'rgba(2, 132, 199, 0.32)',
    glow: 'rgba(2, 132, 199, 0.09)',
    bodyTop: '#f8fbff',
    bodyMid: '#e6eff7',
    bodyEdge: '#ccdae8',
    graticule: 'rgba(2, 132, 199, 0.12)',
    tick: 'rgba(20, 27, 38, 0.18)',
    tickMajor: 'rgba(2, 132, 199, 0.62)',
    star: [20, 27, 38],
    ocean: [112, 158, 198],
    landHi: [16, 116, 82],
    landLo: [154, 116, 60],
    beacon: '#b45309',
    beaconHalo: 'rgba(2, 132, 199, 0.32)',
  },
  violet: {
    swatch: '#7d4b9d',
    rim: 'rgba(125, 75, 157, 0.32)',
    glow: 'rgba(125, 75, 157, 0.08)',
    bodyTop: '#fcfaff',
    bodyMid: '#ede8f2',
    bodyEdge: '#d8cfe2',
    graticule: 'rgba(125, 75, 157, 0.11)',
    tick: 'rgba(20, 27, 38, 0.18)',
    tickMajor: 'rgba(125, 75, 157, 0.62)',
    star: [20, 27, 38],
    ocean: [156, 162, 184],
    landHi: [96, 48, 128],
    landLo: [148, 96, 178],
    beacon: '#6d285c',
    beaconHalo: 'rgba(125, 75, 157, 0.32)',
  },
}

export function getEarthPaletteTokens(
  palette: EarthPalette,
  theme: 'dark' | 'light',
): EarthPaletteTokens {
  return theme === 'light' ? LIGHT_EARTH_PALETTES[palette] : DARK_EARTH_PALETTES[palette]
}
