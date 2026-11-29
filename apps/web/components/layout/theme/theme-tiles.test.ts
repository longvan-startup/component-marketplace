import { describe, expect, test } from 'bun:test'
import { layoutTiles, TILE_SPAN, tilePath, tileProgress } from './theme-tiles'

const SIZE = 100
const tiles = layoutTiles(1250, 730, { x: 1200, y: 30 }, SIZE)

describe('theme switch tiles', () => {
  test('the grid covers the whole screen, partial cells included', () => {
    expect(tiles).toHaveLength(13 * 8)
    expect(Math.max(...tiles.map((t) => t.x + SIZE / 2))).toBeGreaterThanOrEqual(1250)
    expect(Math.max(...tiles.map((t) => t.y + SIZE / 2))).toBeGreaterThanOrEqual(730)
  })

  test('the wave starts at the button and every tile finishes in time', () => {
    const near = tiles.find((t) => t.x === 1150 && t.y === 50)
    const far = tiles.find((t) => t.x === 50 && t.y === 750)
    expect(near?.delay ?? 1).toBeLessThan(0.05)
    expect(far?.delay).toBeCloseTo(1 - TILE_SPAN)
    for (const tile of tiles) expect(tileProgress(tile, 1)).toBeCloseTo(1)
  })

  test('nothing shows at the start; at the end each tile is a square covering its cell', () => {
    for (const tile of tiles) expect(tilePath(tile, tileProgress(tile, 0), SIZE)).toBe('')
    // Side 120 around (50, 50): square corners, no rotation left.
    const first = tiles[0]
    expect(first && tilePath(first, 1, SIZE)).toStartWith('M-10.0 -10.0L110.0 -10.0')
  })
})
