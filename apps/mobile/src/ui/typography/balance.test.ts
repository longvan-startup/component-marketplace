import { expect, test } from 'bun:test'

import { balancedWidth } from './balance'

test('splits an uneven wrap into two even lines', () => {
  /* 320 fits five words and leaves one alone; balanced lines hold three each */
  const width = balancedWidth([50, 50, 50, 50, 50, 50], 10, 320)
  expect(width).toBeGreaterThanOrEqual(170)
  expect(width).toBeLessThan(180)
})

test('hugs a single line and never passes the limit', () => {
  expect(balancedWidth([40, 40], 10, 300)).toBeLessThan(95)
  expect(balancedWidth([400], 10, 300)).toBe(300)
})
