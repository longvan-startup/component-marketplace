import { expect, test } from 'bun:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { GlassBubble } from './glass-bubble'

test('Glass Bubble exposes keyboard help, a reset control, and a live position status', () => {
  const html = renderToStaticMarkup(
    createElement(GlassBubble, {
      image: '/demo/image-accordion/violet-dunes.svg',
      label: 'Reset refraction sphere',
      instructions: 'Use arrow keys to move it. Press Home to reset.',
      resetLabel: 'Reset position',
      formatPosition: (x, y) => `Position ${x}%, ${y}%`,
    }),
  )

  expect(html).toContain('type="button"')
  expect(html).toContain('aria-label="Reset refraction sphere"')
  expect(html).toContain('Use arrow keys to move it. Press Home to reset.')
  expect(html).toContain('>Reset position</button>')
  expect(html).toContain('aria-live="polite"')
})
