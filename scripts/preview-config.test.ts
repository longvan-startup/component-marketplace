import { describe, expect, test } from 'bun:test'
import { buildPreviewRuntimeUrl, parseHexRgb, resolvePreviewConfig } from './preview-config'

describe('preview-config', () => {
  test('parseHexRgb parses 6-digit hex colors and falls back safely', () => {
    expect(parseHexRgb('#f5f4f0')).toEqual({ r: 245, g: 244, b: 240 })
    expect(parseHexRgb('#09090b')).toEqual({ r: 9, g: 9, b: 11 })
    expect(parseHexRgb('invalid')).toEqual({ r: 9, g: 9, b: 11 })
  })

  test('resolvePreviewConfig preserves legacy dark defaults and full-bleed slugs', () => {
    expect(resolvePreviewConfig('rotary-knob')).toEqual({
      theme: 'dark',
      bgHex: '#09090b',
      bgRgb: { r: 9, g: 9, b: 11 },
      bare: false,
      fullBleed: false,
    })
    expect(resolvePreviewConfig('sand-earth-globe').fullBleed).toBe(true)
  })

  test('resolvePreviewConfig applies custom light theme, canvas bg, bare, and fullBleed', () => {
    const config = resolvePreviewConfig('receipt-card', {
      design: {
        archetype: 'warm-paper',
        anchor: 'Thermal receipt on cotton newsprint',
        previewTheme: 'light',
        previewBg: '#ebe7de',
        previewBare: true,
        previewFullBleed: false,
        palette: ['#faf8f2', '#1e2022'],
        surface: 'matte cotton paper',
        typography: 'tabular serif',
        signatureDetail: 'perforated tear edge',
      },
    })
    expect(config).toEqual({
      theme: 'light',
      bgHex: '#ebe7de',
      bgRgb: { r: 235, g: 231, b: 222 },
      bare: true,
      fullBleed: false,
    })
  })

  test('buildPreviewRuntimeUrl keeps glass-bubble legacy path and passes theme/bare/bg params', () => {
    const legacy = resolvePreviewConfig('glass-bubble')
    expect(buildPreviewRuntimeUrl('http://localhost:3000', 'glass-bubble', legacy)).toBe(
      'http://localhost:3000/runtime/glass-bubble/index.html?lang=en&theme=dark&title=Glass+Bubble',
    )

    const darkDefault = resolvePreviewConfig('rotary-knob')
    expect(buildPreviewRuntimeUrl('http://localhost:3000', 'rotary-knob', darkDefault)).toBe(
      'http://localhost:3000/en/runtime/rotary-knob?theme=dark',
    )

    const lightBare = resolvePreviewConfig('receipt-card', {
      design: {
        archetype: 'warm-paper',
        anchor: 'Thermal receipt',
        previewTheme: 'light',
        previewBg: '#ebe7de',
        previewBare: true,
        palette: ['#faf8f2', '#1e2022'],
        surface: 'matte paper',
        typography: 'serif',
        signatureDetail: 'torn bottom edge',
      },
    })
    expect(buildPreviewRuntimeUrl('http://localhost:3000', 'receipt-card', lightBare)).toBe(
      'http://localhost:3000/en/runtime/receipt-card?theme=light&bare=1&bg=%23ebe7de',
    )
  })
})
