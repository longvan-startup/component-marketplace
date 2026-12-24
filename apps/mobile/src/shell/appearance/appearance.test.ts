import { expect, mock, test } from 'bun:test'

mock.module('@shopify/react-native-skia', () => ({ Skia: {}, processTransform3d: () => [] }))
const { layoutTiles, TILE_SPAN, tileProgress } = await import('./theme-tiles')
const { cipherChar, localeDisplayWord, scrambleFrame } = await import('./scramble')

test('tiles cover the screen and start from the tapped point', () => {
  const tiles = layoutTiles(400, 900, { x: 380, y: 40 })
  expect(tiles).toHaveLength(4 * 9)
  const first = tiles.reduce((a, b) => (a.delay < b.delay ? a : b))
  expect(first.x).toBeGreaterThan(300)
  expect(first.y).toBeLessThan(110)
  for (const tile of tiles) {
    expect(tile.delay).toBeLessThanOrEqual(1 - TILE_SPAN)
    expect(tileProgress(tile, 1)).toBeCloseTo(1)
  }
})

test('the language word decodes from the left and keeps its spaces', () => {
  const word = localeDisplayWord('vi')
  expect(scrambleFrame(word, 1, 9)).toBe(word)
  expect(scrambleFrame(word, 0.5, 3).startsWith('TIẾNG ')).toBe(true)
  expect(scrambleFrame(word, 0, 3)[5]).toBe(' ')
})

test('the splash wordmark ends on the real letters', () => {
  const word = 'LUVA UI'
  expect(Array.from(word, (_, i) => cipherChar(word, i, 1)).join('')).toBe(word)
  expect(cipherChar(word, 6, 0)).not.toBe('I')
})
