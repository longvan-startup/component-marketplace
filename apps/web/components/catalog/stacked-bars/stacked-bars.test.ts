import { expect, test } from 'bun:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { StackedBars } from './stacked-bars'
import { layoutColumns, niceCeiling, STACKED_BARS_SAMPLE_DATA, share } from './stacked-bars-data'

test('stacked bars renders one keyboard-selectable column per bar', () => {
  const html = renderToStaticMarkup(createElement(StackedBars, { bars: 6 }))

  expect(html).toContain('Traffic mix')
  expect(html).toContain('role="listbox"')
  expect(html).toContain('aria-label="Columns, use the arrow keys to move"')
  expect((html.match(/role="option"/g) ?? []).length).toBe(6)
  expect(html).toContain('aria-pressed="true"')
})

test('stacked bars takes its text from labels', () => {
  const html = renderToStaticMarkup(
    createElement(StackedBars, { bars: 3, labels: { title: 'Nguồn truy cập' } }),
  )

  expect(html).toContain('Nguồn truy cập')
  expect(html).not.toContain('Traffic mix')
})

test('stacked bars explains when there is no data', () => {
  const html = renderToStaticMarkup(createElement(StackedBars, { data: [] }))

  expect(html).toContain('No data to show yet.')
  expect(html).not.toContain('role="listbox"')
})

test('niceCeiling rounds up to a readable axis top', () => {
  expect(niceCeiling(5300)).toBe(6000)
  expect(niceCeiling(1000)).toBe(1000)
  expect(niceCeiling(0)).toBeGreaterThan(0)
})

test('layoutColumns drops hidden series and fills share mode to 100%', () => {
  const data = [
    { label: 'A', values: [30, 10] },
    { label: 'B', values: [10, 10] },
  ]
  const value = layoutColumns(data, 2, new Set([1]), 'value')
  expect(value.columns.map((column) => column.total)).toEqual([30, 10])
  expect(value.columns[0]?.parts).toEqual([1, 0])

  const shares = layoutColumns(data, 2, new Set(), 'share')
  expect(shares.columns.every((column) => column.height === 1)).toBe(true)
  expect(share(10, 40)).toBe(25)
})

test('sample data covers twelve months', () => {
  expect(STACKED_BARS_SAMPLE_DATA).toHaveLength(12)
})
