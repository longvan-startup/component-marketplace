import { describe, expect, test } from 'bun:test'
import { normalizeMatrixText, rasterizeMatrixText } from './matrix-font'

describe('pixel-matrix-board bitmap font', () => {
  test('folds Vietnamese diacritics cleanly into uppercase matrix characters', () => {
    expect(normalizeMatrixText('Hệ thống 99.9% OK!')).toBe('HE THONG 99.9% OK!')
    expect(normalizeMatrixText('   ')).toBe('PIXEL READY')
  })

  test('rasterizes 7 rows with 5 columns per character plus 1-column spacing', () => {
    const grid = rasterizeMatrixText('HI')
    expect(grid.length).toBe(7)
    expect(grid[0]?.length).toBe(5 + 1 + 5)
    expect(grid.flat().some(Boolean)).toBe(true)
  })
})
