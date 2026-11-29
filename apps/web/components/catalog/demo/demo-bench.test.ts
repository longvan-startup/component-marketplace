import { expect, test } from 'bun:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MOCK_COMPONENTS } from '../../../mocks/components'
import { MOCK_DEMOS } from '../../../mocks/demos'
import { DemoBench } from './demo-bench'
import { DemoCodePanel } from './demo-code-panel'

test('Bench keeps the preview and controls in a responsive dialog', () => {
  const demo = MOCK_DEMOS.find((entry) => entry.slug === 'shimmer-skeleton-block')
  const item = MOCK_COMPONENTS.find((entry) => entry.slug === 'shimmer-skeleton-block')
  if (!demo || !item) throw new Error('Expected the Shimmer Skeleton demo fixture')

  const html = renderToStaticMarkup(
    createElement(DemoBench, {
      demo,
      item,
      sourceMode: 'mock',
      originRef: { current: null },
      onClose: () => {},
    }),
  )

  expect(html).toContain('aria-label="Bản xem trước"')
  expect(html).toContain('>Thử điều chỉnh</h3>')
  expect(html).toContain('grid-rows-[minmax(180px,1fr)_minmax(140px,0.8fr)]')
  expect(html).not.toContain('Mã nguồn')
})

test('Image Accordion dialog exposes a code and usage view', () => {
  const demo = MOCK_DEMOS.find((entry) => entry.slug === 'image-accordion')
  const item = MOCK_COMPONENTS.find((entry) => entry.slug === 'image-accordion')
  if (!demo || !item) throw new Error('Expected the Image Accordion demo fixture')

  const html = renderToStaticMarkup(
    createElement(DemoBench, {
      demo,
      item,
      sourceMode: 'mock',
      originRef: { current: null },
      onClose: () => {},
    }),
  )

  expect(html).toContain('Mã nguồn')
  expect(demo.guide).toBeDefined()
  if (!demo.guide) throw new Error('Expected Image Accordion guide data')

  const codeMarkup = renderToStaticMarkup(
    createElement(DemoCodePanel, { item, guide: demo.guide, sourceMode: 'mock' }),
  )
  expect(codeMarkup).toContain('Cách dùng')
  expect(codeMarkup).toContain('Props')
})

test('Stacked Bars is available in the shared bench with its guide and controls', () => {
  const demo = MOCK_DEMOS.find((entry) => entry.slug === 'stacked-bars')
  const item = MOCK_COMPONENTS.find((entry) => entry.slug === 'stacked-bars')
  if (!demo || !item) throw new Error('Expected the Stacked Bars demo fixture')

  const html = renderToStaticMarkup(
    createElement(DemoBench, {
      demo,
      item,
      sourceMode: 'mock',
      originRef: { current: null },
      onClose: () => {},
    }),
  )

  expect(html).toContain('Mã nguồn')
  expect(html).toContain('Số cột')
  expect(demo.src).toBe('/runtime/stacked-bars')
  expect(demo.guide?.license).toBe('MIT')
})
