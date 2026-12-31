import { z } from 'zod'
import { componentContractSchema } from './contract-meta'

/** Bilingual copy pair required by apps/web UI. */
export const localizedTextSchema = z.object({
  vi: z.string().min(1),
  en: z.string().min(1),
})

export const webRangeKnobSchema = z.object({
  key: z.string().min(1),
  label: localizedTextSchema,
  type: z.literal('range'),
  min: z.number(),
  max: z.number(),
  step: z.number().positive(),
  default: z.number(),
})

export const webEnumKnobSchema = z.object({
  key: z.string().min(1),
  label: localizedTextSchema,
  type: z.literal('enum'),
  options: z
    .array(
      z.object({
        value: z.string().min(1),
        label: localizedTextSchema,
      }),
    )
    .min(1),
  default: z.string().min(1),
})

export const webKnobSchema = z.discriminatedUnion('type', [webRangeKnobSchema, webEnumKnobSchema])

export const webGuideLocaleSchema = z.object({
  requirements: z.array(z.string().min(1)),
  install: z.string().min(1),
  usage: z.string().min(1),
  props: z.array(
    z.object({
      name: z.string().min(1),
      type: z.string().min(1),
      defaultValue: z.string().optional(),
      description: z.string().min(1),
    }),
  ),
  behavior: z.array(z.string().min(1)),
  license: z.string().min(1),
})

export const webShowcaseCopySchema = z.object({
  kicker: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  nav: z.tuple([z.string().min(1), z.string().min(1), z.string().min(1)]),
  ctaPrimary: z.string().min(1),
  ctaSecondary: z.string().min(1),
  highlights: z.tuple([z.string().min(1), z.string().min(1), z.string().min(1)]),
})

export const webShowcaseSchema = z.object({
  layout: z.enum([
    'full-bleed-hero',
    'editorial-magazine',
    'fintech-app',
    'trading-terminal',
    'auth-checkout-split',
    'dev-docs-landing',
    'audio-room',
    'reader-transit',
  ]),
  mockDomain: z.string().min(1),
  brand: z.string().min(1),
  accent: z.string().min(1),
  hasAudio: z.boolean().optional(),
  copy: z.object({
    vi: webShowcaseCopySchema,
    en: webShowcaseCopySchema,
  }),
})

/** Canonical visual archetypes used to enforce divergence across registry components. */
export const DESIGN_ARCHETYPES = [
  'swiss-editorial',
  'warm-paper',
  'industrial-hardware',
  'neo-brutalist',
  'daylight-minimal',
  'retro-lcd-eink',
  'optical-glass',
  'horology-metal',
  'tactile-toy',
  'pro-monolith',
  'generative-canvas',
  'photo-editorial',
] as const

export const designArchetypeSchema = z.enum(DESIGN_ARCHETYPES)
export const hexColorSchema = z.string().regex(/^#[0-9a-fA-F]{6}$/)

/** Component design identity card & native preview staging metadata. */
export const webDesignSchema = z.object({
  archetype: designArchetypeSchema,
  anchor: z.string().min(4).max(160),
  previewTheme: z.enum(['light', 'dark']),
  previewBg: hexColorSchema.optional(),
  previewBare: z.boolean().optional(),
  previewFullBleed: z.boolean().optional(),
  palette: z.array(hexColorSchema).min(2).max(6),
  surface: z.string().min(4).max(160),
  typography: z.string().min(4).max(160),
  signatureDetail: z.string().min(4).max(200),
  brandAccentReason: z.string().min(8).max(200).optional(),
})

/** Per-component web metadata stored in `packages/registry/src/<slug>/meta.json`. */
export const registryWebMetaSchema = z.object({
  summary: localizedTextSchema,
  description: localizedTextSchema.optional(),
  knobs: z.array(webKnobSchema).default([]),
  autoplay: z
    .object({
      everyMs: z.number().int().positive(),
    })
    .optional(),
  frame: z
    .object({
      maxWidth: z.enum(['lg', 'xl', '2xl']).default('2xl'),
    })
    .optional(),
  labels: z
    .object({
      vi: z.record(z.string(), z.string()),
      en: z.record(z.string(), z.string()),
    })
    .optional(),
  design: webDesignSchema.optional(),
  contract: componentContractSchema.optional(),
  showcase: webShowcaseSchema.optional(),
  guide: z
    .object({
      vi: webGuideLocaleSchema,
      en: webGuideLocaleSchema,
    })
    .optional(),
})

export type LocalizedText = z.infer<typeof localizedTextSchema>
export type WebKnob = z.infer<typeof webKnobSchema>
export type WebGuideLocale = z.infer<typeof webGuideLocaleSchema>
export type WebShowcaseCopy = z.infer<typeof webShowcaseCopySchema>
export type WebShowcase = z.infer<typeof webShowcaseSchema>
export type DesignArchetype = z.infer<typeof designArchetypeSchema>
export type WebDesignMeta = z.infer<typeof webDesignSchema>
export type RegistryWebMeta = z.infer<typeof registryWebMetaSchema>
