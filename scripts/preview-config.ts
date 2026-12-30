import type { RegistryWebMeta } from '@marketplace/registry'

/** Existing full-bleed slugs captured without card chrome padding. */
export const LEGACY_FULL_BLEED_SLUGS: ReadonlySet<string> = new Set([
  'fluid-ink-ribbon',
  'still-pond-ripple',
  'mono-color-curtain',
  'image-accordion',
  'glass-bubble',
  'stone-skip',
  'sand-earth-globe',
])

export type PreviewCaptureConfig = {
  theme: 'light' | 'dark'
  bgHex: string
  bgRgb: { r: number; g: number; b: number }
  bare: boolean
  fullBleed: boolean
}

const DEFAULT_RGB = { r: 9, g: 9, b: 11 }
const HEX_RE = /^#([0-9a-fA-F]{2})([0-9a-fA-F]{2})([0-9a-fA-F]{2})$/

export function parseHexRgb(hex: string): { r: number; g: number; b: number } {
  const match = HEX_RE.exec(hex)
  if (!match?.[1] || !match[2] || !match[3]) return DEFAULT_RGB
  return {
    r: Number.parseInt(match[1], 16),
    g: Number.parseInt(match[2], 16),
    b: Number.parseInt(match[3], 16),
  }
}

export function resolvePreviewConfig(
  slug: string,
  meta?: Pick<RegistryWebMeta, 'design'>,
): PreviewCaptureConfig {
  const design = meta?.design
  const theme = design?.previewTheme ?? 'dark'
  const bgHex = design?.previewBg ?? (theme === 'light' ? '#f5f4f0' : '#09090b')
  return {
    theme,
    bgHex,
    bgRgb: parseHexRgb(bgHex),
    bare: design?.previewBare ?? false,
    fullBleed: design?.previewFullBleed ?? LEGACY_FULL_BLEED_SLUGS.has(slug),
  }
}

export function buildPreviewRuntimeUrl(
  baseUrl: string,
  slug: string,
  config: PreviewCaptureConfig,
): string {
  if (slug === 'glass-bubble') {
    return `${baseUrl}/runtime/glass-bubble/index.html?lang=en&theme=dark&title=Glass+Bubble`
  }
  const params = new URLSearchParams({ theme: config.theme })
  if (config.bare) params.set('bare', '1')
  if (config.bgHex.toLowerCase() !== '#09090b') params.set('bg', config.bgHex)
  return `${baseUrl}/en/runtime/${slug}?${params.toString()}`
}
