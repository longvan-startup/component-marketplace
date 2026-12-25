/** Raw colour scale shared by the ported web effects. Same values as apps/web globals.css. */
export const VIOLET = {
  100: '#EDE9FE',
  200: '#DDD6FE',
  300: '#C4B5FD',
  400: '#A78BFA',
  500: '#8B5CF6',
  600: '#7C3AED',
  700: '#7008E7',
  800: '#5B21B6',
  950: '#1B0D3D',
} as const
/** Text and dark shapes on the light violet home card. */
export const VIOLET_INK = '#14082E'

/** Logo blocks, bottom left to top right: primary light, primary, primary dark. */
export const BRAND_SHADES = {
  light: ['#A78BFA', '#7C3AED', '#5B21B6'],
  dark: ['#C4B5FD', '#A78BFA', '#7C3AED'],
} as const

export const SKY = { 300: '#7DD3FC', 400: '#38BDF8', 500: '#0EA5E9', 600: '#0284C7' } as const
export const AMBER = { 500: '#F59E0B', 600: '#D97706' } as const
export const ROSE = { 400: '#FB7185', 500: '#F43F5E', 600: '#E11D48' } as const
/** Light stage behind a demo, same as the runtime page. */
export const STAGE_LIGHT = '#F3F2ED'
export const INDIGO = { 400: '#818CF8' } as const
export const CYAN = { 300: '#67E8F9', 400: '#22D3EE' } as const
/** Edge light inside the glass blocks of the pricing hero. */
export const GLASS_EDGE = '#6D28D9'
export const FUCHSIA = { 400: '#E879F9' } as const
export const EMERALD = {
  300: '#6EE7B7',
  400: '#34D399',
  500: '#10B981',
  600: '#059669',
  700: '#047857',
  950: '#022C22',
} as const
export const ZINC = {
  100: '#F4F4F5',
  200: '#E4E4E7',
  300: '#D4D4D8',
  400: '#A1A1AA',
  500: '#71717A',
  900: '#18181B',
  950: '#09090B',
} as const
export const WHITE = '#FFFFFF'
export const BLACK = '#000000'
/** Backdrops of the cinema sections and the Pro price card. */
export const NIGHT = { manifesto: '#05040C', video: '#040309', plan: '#101017' } as const

function channels(hex: string): [number, number, number] {
  const n = Number.parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

/** A token colour at the given opacity. */
export function alpha(hex: string, opacity: number): string {
  const [r, g, b] = channels(hex)
  return `rgba(${r}, ${g}, ${b}, ${opacity})`
}

/** CSS color-mix(in srgb, a weight, b): weights are normalised the same way. */
export function mix(a: string, weightA: number, b: string, weightB: number): string {
  const ca = channels(a)
  const cb = channels(b)
  const total = weightA + weightB
  const out = ca.map((v, i) => Math.round((v * weightA + (cb[i] ?? 0) * weightB) / total))
  return `#${out.map((v) => v.toString(16).padStart(2, '0')).join('')}`
}

/** Curtain of the language switch. */
export const VEIL = {
  light: {
    base: '#F9F8FE',
    glow: 'radial-gradient(50% 45% at 50% 50%, rgba(124, 58, 237, 0.13), rgba(124, 58, 237, 0) 72%)',
    ink: '#1E1038',
    accent: '#7C3AED',
    left: 'rgba(124, 58, 237, 0.48)',
    right: 'rgba(56, 189, 248, 0.44)',
  },
  dark: {
    base: '#07060C',
    glow: 'radial-gradient(50% 45% at 50% 50%, rgba(124, 58, 237, 0.24), rgba(124, 58, 237, 0) 72%)',
    ink: '#F5F3FF',
    accent: '#A78BFA',
    left: 'rgba(167, 139, 250, 0.68)',
    right: 'rgba(125, 211, 252, 0.56)',
  },
} as const

/** Brand colours of the Google mark. */
export const GOOGLE = {
  blue: '#4285F4',
  green: '#34A853',
  yellow: '#FBBC04',
  red: '#EA4335',
} as const
