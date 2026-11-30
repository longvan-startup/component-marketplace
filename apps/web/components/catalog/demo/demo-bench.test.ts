import { expect, test } from 'bun:test'
import { type ComponentProps, createElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { LocaleProvider } from '../../../i18n/client'
import { MOCK_COMPONENTS } from '../../../mocks/components'
import { MOCK_DEMOS } from '../../../mocks/demos'
import { DemoBench } from './demo-bench'
import { DemoCodePanel } from './demo-code-panel'

/** Components read their wording from the provider, as under app/[lang]. */
const inVietnamese = (node: ReactNode) =>
  createElement(LocaleProvider, { locale: 'vi' } as ComponentProps<typeof LocaleProvider>, node)

test('Bench keeps the preview and controls in a responsive dialog', () => {
  const demo = MOCK_DEMOS.find((entry) => entry.slug === 'shimmer-skeleton-block')
  const item = MOCK_COMPONENTS.find((entry) => entry.slug === 'shimmer-skeleton-block')
  if (!demo || !item) throw new Error('Expected the Shimmer Skeleton demo fixture')

  const html = renderToStaticMarkup(
    inVietnamese(
      createElement(DemoBench, {
        demo,
        item,
        sourceMode: 'mock',
        originRef: { current: null },
        onClose: () => {},
      }),
    ),
  )

  expect(html).toContain('aria-label="Bản xem trước"')
  expect(html).toContain('>Thử điều chỉnh</h3>')
  expect(html).toContain('md:grid-cols-[minmax(0,1fr)_340px]')
  expect(html).toContain('>Tự chạy</button>')
  expect(html).toContain('>Chi tiết</h3>')
  expect(html).not.toContain('Mã nguồn')
})

test('Image Accordion dialog exposes a code and usage view', () => {
  const demo = MOCK_DEMOS.find((entry) => entry.slug === 'image-accordion')
  const item = MOCK_COMPONENTS.find((entry) => entry.slug === 'image-accordion')
  if (!demo || !item) throw new Error('Expected the Image Accordion demo fixture')

  const html = renderToStaticMarkup(
    inVietnamese(
      createElement(DemoBench, {
        demo,
        item,
        sourceMode: 'mock',
        originRef: { current: null },
        onClose: () => {},
      }),
    ),
  )

  expect(html).toContain('Mã nguồn')
  expect(demo.guide).toBeDefined()
  if (!demo.guide) throw new Error('Expected Image Accordion guide data')

  const codeMarkup = renderToStaticMarkup(
    inVietnamese(createElement(DemoCodePanel, { item, guide: demo.guide, sourceMode: 'mock' })),
  )
  expect(codeMarkup).toContain('Cách dùng')
  expect(codeMarkup).toContain('Props')
})

test('Stacked Bars is available in the shared bench with its guide and controls', () => {
  const demo = MOCK_DEMOS.find((entry) => entry.slug === 'stacked-bars')
  const item = MOCK_COMPONENTS.find((entry) => entry.slug === 'stacked-bars')
  if (!demo || !item) throw new Error('Expected the Stacked Bars demo fixture')

  const html = renderToStaticMarkup(
    inVietnamese(
      createElement(DemoBench, {
        demo,
        item,
        sourceMode: 'mock',
        originRef: { current: null },
        onClose: () => {},
      }),
    ),
  )

  expect(html).toContain('Mã nguồn')
  expect(html).toContain('Số cột')
  expect(demo.src).toBe('/runtime/stacked-bars')
  expect(demo.guide?.license).toBe('MIT')
})
