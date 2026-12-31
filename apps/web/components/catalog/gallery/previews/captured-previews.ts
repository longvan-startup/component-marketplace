import {
  GENERATED_REGISTRY_SLUGS,
  GENERATED_WEB_META,
} from '../../../../features/craft/generated/registry-index'

/** How the capture `/previews/<slug>.webp` sits on its card. */
export interface CapturedPreview {
  light: boolean
  fullBleed: boolean
  background: string
}

const FULL_BLEED_SLUGS = new Set<string>([
  'fluid-ink-ribbon',
  'still-pond-ripple',
  'mono-color-curtain',
  'image-accordion',
  'glass-bubble',
  'stone-skip',
  'sand-earth-globe',
])

/**
 * Pro components whose source moved to the private luva-pro repository. The
 * generated index of a public build does not list them, but their captures are
 * still in `public/previews`. The value is the edge colour of the capture.
 */
const MOVED_PRO_PREVIEWS: Record<string, { light: boolean; background: string }> = {
  'glyph-morph-cube': { light: true, background: '#f0efe9' },
  'live-order-book': { light: false, background: '#0c1013' },
  'pixel-dissolve-reveal': { light: true, background: '#f1ede9' },
  'pixel-weather-diorama': { light: true, background: '#eaeef2' },
  'rotary-knob': { light: false, background: '#111111' },
  'sand-earth-globe': { light: false, background: '#0a0e11' },
  'still-pond-ripple': { light: false, background: '#162d3a' },
  'studio-eq-mixer': { light: false, background: '#121416' },
}

const REGISTRY_SLUGS = new Set<string>(GENERATED_REGISTRY_SLUGS)

/** @returns The capture settings, or null when the component has no capture. */
export function capturedPreview(slug: string): CapturedPreview | null {
  const moved = MOVED_PRO_PREVIEWS[slug]
  if (!moved && !REGISTRY_SLUGS.has(slug)) return null
  const design = GENERATED_WEB_META[slug]?.design
  const light = design?.previewTheme ? design.previewTheme === 'light' : (moved?.light ?? false)
  return {
    light,
    fullBleed: design?.previewFullBleed ?? FULL_BLEED_SLUGS.has(slug),
    background: design?.previewBg ?? moved?.background ?? (light ? '#f5f4f0' : '#09090b'),
  }
}
