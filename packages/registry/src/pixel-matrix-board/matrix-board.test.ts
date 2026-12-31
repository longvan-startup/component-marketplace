import { describe, expect, test } from 'bun:test'
import {
  BOARD_COLS,
  getCycleLength,
  isMatrixCellLit,
  isValidPalette,
  resolveMatrixPalette,
} from './matrix-config'
import { rasterizeMatrixText } from './matrix-font'
import type { PixelMatrixBoardProps } from './pixel-matrix-board'

describe('PixelMatrixBoard config and DX contract', () => {
  test('resolveMatrixPalette accepts valid IDs and falls back to amber', () => {
    expect(resolveMatrixPalette('amber')).toBe('amber')
    expect(resolveMatrixPalette('gameboy')).toBe('gameboy')
    expect(resolveMatrixPalette('cyan')).toBe('cyan')
    expect(resolveMatrixPalette('arcade')).toBe('arcade')
    expect(resolveMatrixPalette(undefined)).toBe('amber')
    expect(resolveMatrixPalette('unknown')).toBe('amber')
    expect(isValidPalette('amber')).toBe(true)
    expect(isValidPalette('unknown')).toBe(false)
  })

  test('computes stable scroll cycle lengths and static cell placement', () => {
    const bitmap = rasterizeMatrixText('OK')
    const cols = bitmap[0]?.length ?? 0
    expect(getCycleLength(cols)).toBeGreaterThan(cols)

    const startCol = Math.floor((BOARD_COLS - cols) * 0.5)
    let litInside = 0
    for (let r = 1; r <= 7; r += 1) {
      for (let c = startCol; c < startCol + cols; c += 1) {
        if (isMatrixCellLit(bitmap, cols, r, c, 0, false)) litInside += 1
      }
    }
    expect(litInside).toBeGreaterThan(0)
    expect(isMatrixCellLit(bitmap, cols, 0, startCol, 0, false)).toBe(false)
    expect(isMatrixCellLit(bitmap, cols, 8, startCol, 0, false)).toBe(false)
  })

  test('accepts controlled, uncontrolled, and readOnly digital-signage props', () => {
    const controlledProps: PixelMatrixBoardProps = {
      text: 'ALL SYSTEMS OK',
      onTextChange: () => {},
      palette: 'gameboy',
      onPaletteChange: () => {},
      readOnly: true,
    }
    const uncontrolledProps: PixelMatrixBoardProps = {
      initialText: 'DEP 14:20',
      defaultPalette: 'amber',
      scrollSpeed: 12,
      autoplayTick: 1,
      theme: 'dark',
      bare: false,
    }
    expect(controlledProps.readOnly).toBe(true)
    expect(controlledProps.palette).toBe('gameboy')
    expect(uncontrolledProps.defaultPalette).toBe('amber')
  })
})
