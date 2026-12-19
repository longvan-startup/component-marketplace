import { z } from 'zod'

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
export type RegistryWebMeta = z.infer<typeof registryWebMetaSchema>
