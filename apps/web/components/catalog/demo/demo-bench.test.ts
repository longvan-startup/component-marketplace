import { expect, test } from 'bun:test'
import { LocaleProvider } from '@marketplace/web-kit/i18n/locale'
import { type ComponentProps, createElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MOCK_COMPONENTS } from '../../../mocks/components'
import { MOCK_DEMOS } from '../../../mocks/demos'
import { DemoBench, ensureDemoDialogOpen, shouldCloseForBackdropClick } from './demo-bench'
import { DemoBenchContent } from './demo-bench-content'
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
  const baseDemo = MOCK_DEMOS.find((entry) => entry.slug === 'vinyl-sleeve')
  const item = MOCK_COMPONENTS.find((entry) => entry.slug === 'vinyl-sleeve')
  if (!baseDemo || !item) throw new Error('Expected the Vinyl Sleeve demo fixture')
  const demo = { ...baseDemo, guide: undefined }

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
  expect(html).toContain('data-stage-theme-toggle=""')
  expect(html).toContain('>Thử điều chỉnh</h3>')
  expect(html).toContain('md:grid-cols-[minmax(0,1fr)_340px]')
  expect(html).toContain('>Tự chạy</button>')
  expect(html).toContain('>Trong trang</button>')
  expect(html).toContain('>Chi tiết</h3>')
  expect(html).not.toContain('Mã nguồn')
})

test('DemoBenchContent renders the live In-Page sample browser frame when view is in-page', () => {
  const demo = MOCK_DEMOS.find((entry) => entry.slug === 'vietqr-transfer-pad')
  const item = MOCK_COMPONENTS.find((entry) => entry.slug === 'vietqr-transfer-pad')
  if (!demo || !item) throw new Error('Expected VietQR fixture')

  const html = renderToStaticMarkup(
    inVietnamese(
      createElement(DemoBenchContent, {
        demo,
        item,
        sourceMode: 'mock',
        values: {},
        view: 'in-page',
        onViewChange: () => {},
        showFrame: true,
        dialogRef: { current: null },
        closeRef: { current: null },
        frameRef: { current: null },
        onChange: () => {},
        onClose: () => {},
        onBackdropClick: () => {},
      }),
    ),
  )

  expect(html).toContain('app.luva-bank.vn/transfer')
  expect(html).toContain('/vi/runtime/showcase/vietqr-transfer-pad')
  expect(html).toContain('/showcase/vietqr-transfer-pad')
  expect(html).toContain('Mở toàn màn hình')
  expect(html).toContain('grid-cols-1')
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

test('the three-panel popup keeps Glass Bubble runtime copy localized', () => {
  const demo = MOCK_DEMOS.find((entry) => entry.slug === 'glass-bubble')
  const item = MOCK_COMPONENTS.find((entry) => entry.slug === 'glass-bubble')
  if (!demo || !item) throw new Error('Expected the Glass Bubble demo fixture')

  for (const [locale, provider] of [
    ['vi', inVietnamese],
    ['en', inEnglish],
  ] as const) {
    const html = renderToStaticMarkup(
      provider(
        createElement(DemoBenchContent, {
          demo,
          item,
          sourceMode: 'live',
          values: {},
          view: 'preview',
          onViewChange: () => {},
          showFrame: true,
          dialogRef: { current: null },
          closeRef: { current: null },
          frameRef: { current: null },
          onChange: () => {},
          onClose: () => {},
          onBackdropClick: () => {},
        }),
      ),
    )
    expect(html).toContain('md:grid-cols-[minmax(0,1fr)_340px]')
    expect(html).toContain(`/runtime/glass-bubble/index.html?lang=${locale}`)
    expect(html).toContain('instructions=')
    expect(html).toContain('reset=')
    expect(html).toContain('position=')
    expect(html).toContain('sandbox="allow-scripts"')
  }
})

test('the popup still shows details for a component without a demo', () => {
  const item = MOCK_COMPONENTS[0]
  if (!item) throw new Error('Expected a catalog fixture')
  const html = renderToStaticMarkup(
    inVietnamese(
      createElement(DemoBench, {
        demo: null,
        item,
        sourceMode: 'mock',
        originRef: { current: null },
        onClose: () => {},
      }),
    ),
  )
  expect(html).toContain('Chưa có demo')
  expect(html).toContain('>Chi tiết</h3>')
  expect(html).not.toContain('<iframe')
})

test('Image Accordion popup localizes knobs, summary, description and includes Community CTA', () => {
  const demo = MOCK_DEMOS.find((entry) => entry.slug === 'image-accordion')
  const item = MOCK_COMPONENTS.find((entry) => entry.slug === 'image-accordion')
  if (!demo || !item) throw new Error('Expected the Image Accordion demo fixture')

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

  expect(vi).toContain('Độ mở')
  expect(vi).toContain('Độ ảnh hưởng')
  expect(vi).toContain('Cộng đồng')
  expect(en).toContain('Expand width')
  expect(en).toContain('Neighbor reach')
  expect(en).toContain('Bounce')
  expect(en).toContain('Gap (px)')
  expect(en).toContain('Community')
  expect(en).not.toContain('Độ mở')
  expect(en).not.toContain('Mở rộng ảnh đang chọn')
})

test('DemoCodePanel localizes summary and full guide content for all guided demos', () => {
  const VIETNAMESE = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i
  const guided = MOCK_DEMOS.filter((entry) => entry.guide)
  expect(guided.length).toBe(MOCK_COMPONENTS.length)

  for (const demo of guided) {
    const item = MOCK_COMPONENTS.find((entry) => entry.slug === demo.slug)
    if (!item || !demo.guide) throw new Error(`Missing fixture for ${demo.slug}`)

    const enHtml = renderToStaticMarkup(
      inEnglish(createElement(DemoCodePanel, { item, guide: demo.guide, sourceMode: 'mock' })),
    )
    const viHtml = renderToStaticMarkup(
      inVietnamese(createElement(DemoCodePanel, { item, guide: demo.guide, sourceMode: 'mock' })),
    )

    expect(enHtml).toContain(`Using ${item.name}`)
    expect(enHtml).toContain('Requirements')
    expect(enHtml).toContain('Installation')
    expect(VIETNAMESE.test(enHtml)).toBe(false)

    expect(viHtml).toContain(`Dùng ${item.name}`)
    expect(viHtml).toContain('Yêu cầu')
    expect(viHtml).toContain('Cài đặt')
  }
})
