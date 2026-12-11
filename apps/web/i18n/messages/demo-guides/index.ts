/** Localized demo usage guides indexed by component slug. */
import type { DemoGuide } from '../../../features/demo/demo-manifest'
import { glassBubbleGuide } from './glass-bubble'
import { imageAccordionGuide } from './image-accordion'
import { stackedBarsGuide } from './stacked-bars'
import { stoneSkipGuide } from './stone-skip'

const vi: Record<string, DemoGuide> = {
  'glass-bubble': glassBubbleGuide.vi,
  'image-accordion': imageAccordionGuide.vi,
  'stone-skip': stoneSkipGuide.vi,
  'stacked-bars': stackedBarsGuide.vi,
}

const en: Record<string, DemoGuide> = {
  'glass-bubble': glassBubbleGuide.en,
  'image-accordion': imageAccordionGuide.en,
  'stone-skip': stoneSkipGuide.en,
  'stacked-bars': stackedBarsGuide.en,
}

export const demoGuides = { vi, en }
