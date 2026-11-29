import { expect, test } from 'bun:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { StackedBars } from './stacked-bars'

test('stacked bars labels sample data and exposes keyboard-selectable columns', () => {
  const html = renderToStaticMarkup(createElement(StackedBars, { bars: 6 }))

  expect(html).toContain('Dữ liệu minh hoạ')
  expect(html).toContain('role="listbox"')
  expect(html).toContain('aria-label="Các cột dữ liệu minh hoạ"')
  expect((html.match(/role="option"/g) ?? []).length).toBe(6)
})

test('stacked bars explains when there is no data', () => {
  const html = renderToStaticMarkup(createElement(StackedBars, { data: [] }))

  expect(html).toContain('Chưa có dữ liệu để hiển thị.')
  expect(html).not.toContain('role="listbox"')
})
