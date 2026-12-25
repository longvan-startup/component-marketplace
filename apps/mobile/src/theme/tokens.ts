/**
 * Luva UI mobile design tokens, mirroring the established Figma "Color/Light"
 * and dark theme palette from the repository.
 */

export type ThemePreference = 'system' | 'light' | 'dark'
export type ResolvedTheme = 'light' | 'dark'

export interface MobilePalette {
  background: string
  surface: string
  surfaceElevated: string
  muted: string
  mutedHover: string
  border: string
  foreground: string
  mutedForeground: string
  primary: string
  primaryLight: string
  primaryDark: string
  primaryForeground: string
  primarySoft: string
  accent: string
  accentForeground: string
  accentSoft: string
  danger: string
  dangerForeground: string
  stage: string
  stageForeground: string
  stageMuted: string
  scrim: string
  tabBarBg: string
  tabBarBorder: string
}

export const LIGHT_PALETTE: MobilePalette = {
  background: '#FAFAFA',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  muted: '#F4F4F5',
  mutedHover: '#EBEBED',
  border: '#E4E4E7',
  foreground: '#18181B',
  mutedForeground: '#52525B',
  primary: '#7C3AED',
  primaryLight: '#A78BFA',
  primaryDark: '#5B21B6',
  primaryForeground: '#FFFFFF',
  primarySoft: '#F3EEFF',
  accent: '#047857',
  accentForeground: '#FFFFFF',
  accentSoft: '#ECFDF5',
  danger: '#B91C1C',
  dangerForeground: '#FFFFFF',
  stage: '#18181B',
  stageForeground: '#F4F4F5',
  stageMuted: '#A1A1AA',
  scrim: 'rgba(11, 11, 13, 0.48)',
  tabBarBg: 'rgba(255, 255, 255, 0.96)',
  tabBarBorder: '#E4E4E7',
}

export const DARK_PALETTE: MobilePalette = {
  background: '#0B0B0D',
  surface: '#131316',
  surfaceElevated: '#1A1A1F',
  muted: '#1C1C21',
  mutedHover: '#25252B',
  border: '#2A2A31',
  foreground: '#F4F4F5',
  mutedForeground: '#A1A1AA',
  primary: '#A78BFA',
  primaryLight: '#C4B5FD',
  primaryDark: '#7C3AED',
  primaryForeground: '#14082E',
  primarySoft: '#221A38',
  accent: '#34D399',
  accentForeground: '#052E1C',
  accentSoft: '#0D2921',
  danger: '#F87171',
  dangerForeground: '#2B0A0A',
  stage: '#18181B',
  stageForeground: '#F4F4F5',
  stageMuted: '#A1A1AA',
  scrim: 'rgba(0, 0, 0, 0.68)',
  tabBarBg: 'rgba(19, 19, 22, 0.96)',
  tabBarBorder: '#2A2A31',
}

export const RADII = {
  chip: 10,
  control: 12,
  card: 16,
  sheet: 24,
  tabDock: 28,
} as const

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
} as const

export const LAYOUT = {
  minTapTarget: 44,
  tabBarHeight: 64,
  tabBarClearance: 112,
  tabletMaxWidth: 680,
} as const

export function getPalette(theme: ResolvedTheme): MobilePalette {
  return theme === 'dark' ? DARK_PALETTE : LIGHT_PALETTE
}

export function resolveTheme(
  preference: ThemePreference,
  systemScheme: 'light' | 'dark' | null | undefined,
): ResolvedTheme {
  if (preference === 'light' || preference === 'dark') return preference
  return systemScheme === 'dark' ? 'dark' : 'light'
}
