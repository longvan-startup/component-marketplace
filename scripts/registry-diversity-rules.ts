import { type WebDesignMeta, webDesignSchema } from '@marketplace/registry'

export type DiversityRuleResult = {
  rule: string
  ok: boolean
  message: string
}

export const LEGACY_BG_RE = /bg-\[#(?:111218|121319|101117|101116)\]/
export const LEGACY_SHADOW_RE = /shadow-\[0_20px_48px/
export const BRAND_VIOLET_RE = /#7c3aed/i
export const EYEBROW_RE = /font-mono[^\n"']*text-\[10(?:\.5)?px\][^\n"']*tracking-\[0\.1/
export const HINT_RE = /text-center[^\n"']*font-mono[\s\S]{0,120}\.hint\b/
export const UPPER_DOT_RE = /[A-Z0-9][A-Z0-9 -]{3,}\s+·\s+[A-Z0-9][A-Z0-9 -]{1,}/
export const CLUNKY_SERIF_RE = /\b(Cambria|Times New Roman)\b/i
const SERIF_ALLOWED_ARCHETYPES = new Set(['swiss-editorial', 'photo-editorial'])
const KIT_SLUG_RE = /-(?:controls|buttons|kit)$/
const EXPORTED_COMPONENT_RE = /export\s+function\s+[A-Z][A-Za-z0-9]*/g
const COMPOSABLE_PROP_RE = /\b(onClick|onCheckedChange|onChange|variant|className)\b/

export const AI_CLICHE_TERMS = [
  'Kuro Atelier',
  'Nōma Space',
  'Vespera Private',
  'Helios Compute',
  'Northstar Cloud',
  'Kyoto Rain Study',
  'Zurich Grid 04',
  'Midnight Analog Tape',
  'Luva Sound Lab',
  'Luva Studio',
  'Luva Private',
  'real-time FFT',
  'Web Audio',
  '60fps',
] as const

export function checkDesignMetaRequired(slug: string, rawMeta: unknown): DiversityRuleResult {
  const rule = `design-meta:${slug}`
  if (!rawMeta || typeof rawMeta !== 'object') {
    return { rule, ok: false, message: `Missing or invalid meta.json for "${slug}".` }
  }
  const design = (rawMeta as { design?: unknown }).design
  const parsed = webDesignSchema.safeParse(design)
  if (!parsed.success) {
    const detail = parsed.error.issues
      .map((i) => `${i.path.join('.') || 'design'}: ${i.message}`)
      .join('; ')
    return { rule, ok: false, message: `Invalid design block in "${slug}/meta.json": ${detail}.` }
  }
  return {
    rule,
    ok: true,
    message: `"${slug}" declares design archetype "${parsed.data.archetype}".`,
  }
}

export function checkNoTemplateShell(slug: string, combinedSource: string): DiversityRuleResult {
  const rule = `no-template-shell:${slug}`
  if (LEGACY_SHADOW_RE.test(combinedSource)) {
    return {
      rule,
      ok: false,
      message: `"${slug}" reuses legacy wrapper shadow "shadow-[0_20px_48px". Craft component-specific elevation in CSS.`,
    }
  }
  if (/rounded-\[22px\]/.test(combinedSource) && LEGACY_BG_RE.test(combinedSource)) {
    return {
      rule,
      ok: false,
      message: `"${slug}" combines legacy "rounded-[22px]" with a legacy dark wrapper fill.`,
    }
  }
  return { rule, ok: true, message: `"${slug}" does not reuse the legacy wrapper shell.` }
}

export function checkNoBrandBleed(
  slug: string,
  combinedSource: string,
  design?: Pick<WebDesignMeta, 'palette' | 'brandAccentReason'>,
): DiversityRuleResult {
  const rule = `no-brand-bleed:${slug}`
  const hasInSource = BRAND_VIOLET_RE.test(combinedSource)
  const hasInPalette = design?.palette.some((hex) => BRAND_VIOLET_RE.test(hex)) ?? false
  if ((hasInSource || hasInPalette) && !design?.brandAccentReason?.trim()) {
    return {
      rule,
      ok: false,
      message: `"${slug}" uses Luva site violet (#7c3aed) without design.brandAccentReason in meta.json.`,
    }
  }
  return { rule, ok: true, message: `"${slug}" has no unjustified #7c3aed brand bleed.` }
}

export function checkNoChromeSandwich(slug: string, combinedSource: string): DiversityRuleResult {
  const rule = `no-chrome-sandwich:${slug}`
  if (EYEBROW_RE.test(combinedSource) && HINT_RE.test(combinedSource)) {
    return {
      rule,
      ok: false,
      message: `"${slug}" bakes both a tracked mono eyebrow and centered bottom hint into the component.`,
    }
  }
  const dotMatch = combinedSource.match(UPPER_DOT_RE)
  if (dotMatch) {
    return {
      rule,
      ok: false,
      message: `"${slug}" contains uppercase middle-dot chrome ("${dotMatch[0]}").`,
    }
  }
  return { rule, ok: true, message: `"${slug}" has no demo-chrome sandwich pattern.` }
}

export function checkNoAiClicheCopy(slug: string, combinedSource: string): DiversityRuleResult {
  const rule = `no-ai-cliche-copy:${slug}`
  const lower = combinedSource.toLowerCase()
  const hit = AI_CLICHE_TERMS.find((term) => lower.includes(term.toLowerCase()))
  if (hit) {
    return {
      rule,
      ok: false,
      message: `"${slug}" contains banned cliché or technical-manual UI copy: "${hit}".`,
    }
  }
  return {
    rule,
    ok: true,
    message: `"${slug}" contains no banned cliché or technical-manual copy.`,
  }
}

export function checkFontHygiene(
  slug: string,
  combinedSource: string,
  design?: Pick<WebDesignMeta, 'archetype'>,
): DiversityRuleResult {
  const rule = `font-hygiene:${slug}`
  const match = combinedSource.match(CLUNKY_SERIF_RE)
  if (match && !SERIF_ALLOWED_ARCHETYPES.has(design?.archetype ?? '')) {
    return {
      rule,
      ok: false,
      message: `"${slug}" uses OS fallback serif "${match[1]}" outside an editorial archetype. Inherit var(--font-sans) with tabular-nums for functional UI.`,
    }
  }
  return { rule, ok: true, message: `"${slug}" passes typography hygiene.` }
}

export function checkComposableKitApi(slug: string, combinedSource: string): DiversityRuleResult {
  const rule = `composable-kit-api:${slug}`
  if (!KIT_SLUG_RE.test(slug)) {
    return { rule, ok: true, message: `"${slug}" is not a multi-control kit slug.` }
  }
  const components = new Set(combinedSource.match(EXPORTED_COMPONENT_RE) ?? [])
  if (components.size < 2 || !COMPOSABLE_PROP_RE.test(combinedSource)) {
    return {
      rule,
      ok: false,
      message: `"${slug}" must export >=2 reusable UI primitives with consumer props (onClick/onCheckedChange/variant/className), not a closed toy demo.`,
    }
  }
  return { rule, ok: true, message: `"${slug}" exports ${components.size} composable primitives.` }
}

export function checkBatchDiversity(
  orderedNewEntries: Array<{ slug: string; design: WebDesignMeta }>,
): DiversityRuleResult {
  const rule = 'batch-diversity'
  for (let i = 1; i < orderedNewEntries.length; i++) {
    const prev = orderedNewEntries[i - 1]
    const curr = orderedNewEntries[i]
    if (prev && curr && prev.design.archetype === curr.design.archetype) {
      return {
        rule,
        ok: false,
        message: `Consecutive components "${prev.slug}" and "${curr.slug}" repeat archetype "${curr.design.archetype}".`,
      }
    }
  }
  for (let i = 2; i < orderedNewEntries.length; i++) {
    const slice = orderedNewEntries.slice(i - 2, i + 1)
    if (slice.length === 3 && slice.every((entry) => entry.design.previewTheme === 'dark')) {
      return {
        rule,
        ok: false,
        message: `Three consecutive new components (${slice.map((e) => e.slug).join(', ')}) all use previewTheme "dark".`,
      }
    }
  }
  return {
    rule,
    ok: true,
    message: `Checked batch diversity across ${orderedNewEntries.length} new component(s).`,
  }
}
