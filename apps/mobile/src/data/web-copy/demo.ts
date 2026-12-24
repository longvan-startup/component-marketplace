/** Knobs, guides and copy of the live demos, exported from the web app. */
import type { Locale } from '../../i18n/dictionary'
import componentCopy from './component-copy.json'
import guides from './demo-guides.json'
import demos from './demo-knobs.json'

interface RangeKnob {
  key: string
  label: string
  type: 'range'
  min: number
  max: number
  step: number
  default: number
}
interface EnumKnob {
  key: string
  label: string
  type: 'enum'
  options: readonly { value: string; label: string }[]
  default: string
}
export type DemoKnob = RangeKnob | EnumKnob
export type { RangeKnob }
export type DemoValues = Record<string, number | string>

export interface DemoGuide {
  requirements: readonly string[]
  install: string
  usage: string
  props: readonly { name: string; type: string; defaultValue?: string; description: string }[]
  behavior: readonly string[]
  license: string
}

const KNOBS = demos.knobs as Record<string, readonly DemoKnob[]>
const TEXT = demos.text as Record<Locale, Record<'labels' | 'options', Record<string, string>>>
const GUIDES = guides as unknown as Record<Locale, Record<string, DemoGuide>>
const COPY = componentCopy as Record<
  Locale,
  Record<string, { summary: string; description: string }>
>

/** Null when the component has no live demo. */
export function demoKnobs(slug: string, locale: Locale): DemoKnob[] | null {
  const knobs = KNOBS[slug]
  if (!knobs) return null
  const { labels, options } = TEXT[locale]
  return knobs.map((knob) => {
    const label = labels[knob.key] ?? knob.label
    if (knob.type === 'range') return { ...knob, label }
    return {
      ...knob,
      label,
      options: knob.options.map((o) => ({ ...o, label: options[o.value] ?? o.label })),
    }
  })
}

export function defaultValues(knobs: readonly DemoKnob[]): DemoValues {
  return Object.fromEntries(knobs.map((knob) => [knob.key, knob.default]))
}

export function demoGuide(slug: string, locale: Locale): DemoGuide | null {
  return GUIDES[locale][slug] ?? null
}

/** Localized summary and description, or the item's own text for new slugs. */
export function componentText(
  item: { slug: string; summary: string; description: string },
  locale: Locale,
): { summary: string; description: string } {
  return COPY[locale][item.slug] ?? item
}
