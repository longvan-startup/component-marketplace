/** Board geometry, phosphor palette metadata, defaults, and cell addressing for PixelMatrixBoard. */

import type { MatrixPaletteId } from './matrix-font'

export const BOARD_COLS = 57
export const BOARD_ROWS = 9

export interface MatrixCell {
  id: string
  row: number
  col: number
}

/** Precomputed coordinate descriptors so LED cells keep stable semantic keys. */
export const BOARD_CELLS: readonly MatrixCell[] = Array.from(
  { length: BOARD_ROWS * BOARD_COLS },
  (_, index) => {
    const row = Math.floor(index / BOARD_COLS)
    const col = index % BOARD_COLS
    return { id: `r${row}-c${col}`, row, col }
  },
)

export interface PixelMatrixBoardLabels {
  stageLabel: string
  heading: string
  inputPlaceholder: string
  applyBtn: string
  scrollOn: string
  scrollOff: string
  hint: string
}

export const DEFAULT_LABELS: PixelMatrixBoardLabels = {
  stageLabel: 'Station 5x7 LED dot-matrix departure sign',
  heading: 'Platform ticker',
  inputPlaceholder: 'Type departure message…',
  applyBtn: 'Display',
  scrollOn: 'Scroll',
  scrollOff: 'Hold',
  hint: 'Enter a message or switch LED phosphor color to update the display',
}

export interface MatrixPaletteOption {
  id: MatrixPaletteId
  label: string
  swatch: string
}

export const PALETTE_OPTIONS: readonly MatrixPaletteOption[] = [
  { id: 'amber', label: 'Amber LED', swatch: '#f59e0b' },
  { id: 'gameboy', label: 'Emerald LED', swatch: '#22c55e' },
  { id: 'cyan', label: 'Sky blue LED', swatch: '#38bdf8' },
  { id: 'arcade', label: 'Signal red LED', swatch: '#ef4444' },
]

export const DEFAULT_MESSAGE = 'DEP 14:20'

export const STATION_PRESETS: readonly string[] = [
  'EXP SHIBUYA',
  'ON TIME',
  'TRACK 03',
  'NEXT OSAKA',
]

export function getCycleLength(contentCols: number): number {
  const trailGap = Math.max(20, Math.ceil((BOARD_COLS - contentCols) * 0.5) + 18)
  return contentCols + trailGap
}

export function isValidPalette(value: string): value is MatrixPaletteId {
  return value === 'amber' || value === 'gameboy' || value === 'cyan' || value === 'arcade'
}

export function resolveMatrixPalette(value: string | undefined): MatrixPaletteId {
  return value && isValidPalette(value) ? value : 'amber'
}

/** Resolves whether a physical LED diode should illuminate for the current scroll offset. */
export function isMatrixCellLit(
  bitmap: boolean[][],
  contentCols: number,
  row: number,
  col: number,
  offsetCols: number,
  animateScroll: boolean,
): boolean {
  const glyphRow = row - 1
  if (glyphRow < 0 || glyphRow >= 7) return false
  const line = bitmap[glyphRow]
  if (!line) return false

  if (!animateScroll) {
    const startCol = contentCols <= BOARD_COLS ? Math.floor((BOARD_COLS - contentCols) * 0.5) : 1
    const glyphCol = col - startCol
    return glyphCol >= 0 && glyphCol < contentCols ? Boolean(line[glyphCol]) : false
  }

  const totalCycle = getCycleLength(contentCols)
  const initialShift =
    contentCols <= BOARD_COLS ? -Math.floor((BOARD_COLS - contentCols) * 0.5) : -1
  const shifted = col + offsetCols + initialShift
  const wrapped = ((shifted % totalCycle) + totalCycle) % totalCycle
  return wrapped < contentCols ? Boolean(line[wrapped]) : false
}
