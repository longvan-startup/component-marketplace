import { expect, test } from 'bun:test'
import { type ComponentProps, createElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { LocaleProvider } from '../../../i18n/client'
import { MOCK_COMPONENTS } from '../../../mocks/components'
import { MOCK_DEMOS } from '../../../mocks/demos'
import { DemoBench, ensureDemoDialogOpen, shouldCloseForBackdropClick } from './demo-bench'
import { DemoCodePanel } from './demo-code-panel'

/** Components read their wording from the provider, as under app/[lang]. */
const inVietnamese = (node: ReactNode) =>
  createElement(LocaleProvider, { locale: 'vi' } as ComponentProps<typeof LocaleProvider>, node)
const inEnglish = (node: ReactNode) =>
  createElement(LocaleProvider, { locale: 'en' } as ComponentProps<typeof LocaleProvider>, node)

test('dialog opening is safe when Strict Mode replays the effect', () => {
  let open = false
  let showModalCalls = 0
  const dialog = {
    get open() {
      return open
    },
    showModal() {
      if (open) throw new Error('Dialog is already open')
      open = true
      showModalCalls += 1
    },
  } as HTMLDialogElement

  ensureDemoDialogOpen(dialog)
  ensureDemoDialogOpen(dialog)

  expect(showModalCalls).toBe(1)
  expect(open).toBe(true)
})

test('keyboard clicks on dialog controls do not count as backdrop clicks', () => {
  const dialog = {} as HTMLDialogElement
  const control = {} as EventTarget
  const box = { left: 10, right: 100, top: 20, bottom: 200 }

  expect(
    shouldCloseForBackdropClick(
      { target: control, currentTarget: dialog, clientX: 0, clientY: 0 },
      box,
    ),
  ).toBe(false)
  expect(
    shouldCloseForBackdropClick(
      { target: dialog, currentTarget: dialog, clientX: 0, clientY: 0 },
      box,
    ),
  ).toBe(true)
  expect(
    shouldCloseForBackdropClick(
      { target: dialog, currentTarget: dialog, clientX: 50, clientY: 100 },
      box,
    ),
  ).toBe(false)
})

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
  expect(html).toContain('grid-rows-[minmax(180px,1fr)_minmax(140px,0.8fr)]')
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

test('Glass Bubble tuning labels follow the selected language', () => {
  const demo = MOCK_DEMOS.find((entry) => entry.slug === 'glass-bubble')
  const item = MOCK_COMPONENTS.find((entry) => entry.slug === 'glass-bubble')
  if (!demo || !item) throw new Error('Expected the Glass Bubble demo fixture')

  const render = (locale: typeof inVietnamese) =>
    renderToStaticMarkup(
      locale(
        createElement(DemoBench, {
          demo,
          item,
          sourceMode: 'mock',
          originRef: { current: null },
          onClose: () => {},
        }),
      ),
    )
  const vi = render(inVietnamese)
  const en = render(inEnglish)

  expect(vi).toContain('Kích thước')
  expect(vi).toContain('Độ khúc xạ')
  expect(vi).toContain('Độ bo góc cảnh')
  expect(en).toContain('Size')
  expect(en).toContain('Refraction')
  expect(en).toContain('Scene corner radius')
})
