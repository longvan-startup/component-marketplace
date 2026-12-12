/** Localized demo usage guides indexed by component slug. */
import type { DemoGuide } from '../../../features/demo/demo-manifest'
import { commandVaultGuide } from './command-vault'
import { glassBubbleGuide } from './glass-bubble'
import { imageAccordionGuide } from './image-accordion'
import { paperFoldGuide } from './paper-fold'
import { marketCandleGuide } from './pro-pack/market-candle-chart'
import { metallicCardGuide } from './pro-pack/metallic-card'
import { splitFlapGuide } from './split-flap'
import { stackedBarsGuide } from './stacked-bars'
import { stoneSkipGuide } from './stone-skip'
import { vernierRulerGuide } from './vernier-ruler'
import { vinylSleeveGuide } from './vinyl-sleeve'

const vi: Record<string, DemoGuide> = {
  'glass-bubble': glassBubbleGuide.vi,
  'image-accordion': imageAccordionGuide.vi,
  'stone-skip': stoneSkipGuide.vi,
  'stacked-bars': stackedBarsGuide.vi,
  'vinyl-sleeve': vinylSleeveGuide.vi,
  'vernier-ruler': vernierRulerGuide.vi,
  'paper-fold': paperFoldGuide.vi,
  'command-vault': commandVaultGuide.vi,
  'split-flap': splitFlapGuide.vi,
  'market-candle-chart': marketCandleGuide.vi,
  'metallic-card': metallicCardGuide.vi,
}

const en: Record<string, DemoGuide> = {
  'glass-bubble': glassBubbleGuide.en,
  'image-accordion': imageAccordionGuide.en,
  'stone-skip': stoneSkipGuide.en,
  'stacked-bars': stackedBarsGuide.en,
  'vinyl-sleeve': vinylSleeveGuide.en,
  'vernier-ruler': vernierRulerGuide.en,
  'paper-fold': paperFoldGuide.en,
  'command-vault': commandVaultGuide.en,
  'split-flap': splitFlapGuide.en,
  'market-candle-chart': marketCandleGuide.en,
  'metallic-card': metallicCardGuide.en,
}

export const demoGuides = { vi, en }
