import { expect, test } from 'bun:test'
import { shouldLoadCardDemoIframe } from './demo-preview'

test('catalog posters do not mount live iframes', () => {
  for (const slug of [
    'glass-bubble',
    'image-accordion',
    'stone-skip',
    'stacked-bars',
    'vinyl-sleeve',
    'vernier-ruler',
    'paper-fold',
    'command-vault',
    'split-flap',
    'market-candle-chart',
    'metallic-card',
  ]) {
    expect(shouldLoadCardDemoIframe(slug, true, false)).toBe(false)
  }
})

test('other card demos still obey visibility and reduced-motion gates', () => {
  expect(shouldLoadCardDemoIframe('custom-embed-demo', true, false)).toBe(true)
  expect(shouldLoadCardDemoIframe('custom-embed-demo', false, false)).toBe(false)
  expect(shouldLoadCardDemoIframe('custom-embed-demo', true, true)).toBe(false)
})
