import { describe, expect, test } from 'bun:test'

import { DARK_PALETTE, getPalette, LIGHT_PALETTE, resolveTheme } from './tokens'

function hexToLuminance(hex: string): number {
  const clean = hex.replace('#', '')
  const r = Number.parseInt(clean.slice(0, 2), 16) / 255
  const g = Number.parseInt(clean.slice(2, 4), 16) / 255
  const b = Number.parseInt(clean.slice(4, 6), 16) / 255
  const linear = [r, g, b].map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * (linear[0] ?? 0) + 0.7152 * (linear[1] ?? 0) + 0.0722 * (linear[2] ?? 0)
}

function contrastRatio(fgHex: string, bgHex: string): number {
  const l1 = hexToLuminance(fgHex)
  const l2 = hexToLuminance(bgHex)
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return (lighter + 0.05) / (darker + 0.05)
}

describe('mobile theme tokens', () => {
  test('resolveTheme respects explicit overrides and system scheme', () => {
    expect(resolveTheme('dark', 'light')).toBe('dark')
    expect(resolveTheme('light', 'dark')).toBe('light')
    expect(resolveTheme('system', 'dark')).toBe('dark')
    expect(resolveTheme('system', null)).toBe('light')
  })

  test('light and dark text colors meet WCAG AA 4.5:1 contrast', () => {
    const light = getPalette('light')
    const dark = getPalette('dark')

    expect(contrastRatio(light.foreground, light.background)).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(light.mutedForeground, light.surface)).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(light.primaryForeground, light.primary)).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(light.accentForeground, light.accent)).toBeGreaterThanOrEqual(4.5)

    expect(contrastRatio(dark.foreground, dark.background)).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(dark.mutedForeground, dark.surface)).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(dark.primaryForeground, dark.primary)).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(dark.accentForeground, dark.accent)).toBeGreaterThanOrEqual(4.5)
  })

  test('light and dark palettes expose distinct background surfaces', () => {
    expect(LIGHT_PALETTE.background).not.toBe(DARK_PALETTE.background)
  })
})
