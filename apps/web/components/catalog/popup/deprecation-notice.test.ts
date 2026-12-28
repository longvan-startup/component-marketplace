import { expect, test } from 'bun:test'
import { LocaleProvider } from '@marketplace/web-kit/i18n/locale'
import { type ComponentProps, createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MOCK_COMPONENTS } from '../../../mocks/components'
import { DeprecationNotice } from './deprecation-notice'

const [first] = MOCK_COMPONENTS
if (!first) throw new Error('Expected a component in the fixture')

const render = (locale: 'vi' | 'en', item: typeof first) =>
  renderToStaticMarkup(
    createElement(
      LocaleProvider,
      { locale } as ComponentProps<typeof LocaleProvider>,
      createElement(DeprecationNotice, { item }),
    ),
  )

test('shows the message the admin wrote', () => {
  const html = render('en', { ...first, isDeprecated: true, deprecationMessage: 'Use Button v2' })
  expect(html).toContain('role="note"')
  expect(html).toContain('Use Button v2')
})

test('falls back to the default text in the reader language', () => {
  const item = { ...first, isDeprecated: true, deprecationMessage: null }
  expect(render('vi', item)).toContain('đã ngừng hỗ trợ')
  expect(render('en', item)).toContain('This component is deprecated')
})

test('renders nothing for a component that is not deprecated', () => {
  expect(render('en', { ...first, isDeprecated: false })).toBe('')
})
