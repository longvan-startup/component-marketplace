'use client'

/**
 * Pixel Matrix Board — Extruded aluminum 5x7 LED dot-matrix departure sign
 * with smooth pixel-column scrolling, phosphor palette pips, and live message bar.
 */
import {
  BOARD_CELLS,
  BOARD_COLS,
  DEFAULT_LABELS,
  DEFAULT_MESSAGE,
  isMatrixCellLit,
  type PixelMatrixBoardLabels,
} from './matrix-config'
import type { MatrixPaletteId } from './matrix-font'
import { MatrixMessageBar } from './matrix-message-bar'
import { useMatrixBoard } from './use-matrix-board'
import './pixel-matrix-board.css'
import './pixel-matrix-lens.css'
import './pixel-matrix-controls.css'
import './pixel-matrix-pips.css'

export type { PixelMatrixBoardLabels } from './matrix-config'
export type { MatrixPaletteId } from './matrix-font'

export interface PixelMatrixBoardProps {
  text?: string
  initialText?: string
  onTextChange?: (text: string) => void
  palette?: MatrixPaletteId
  defaultPalette?: MatrixPaletteId
  onPaletteChange?: (palette: MatrixPaletteId) => void
  readOnly?: boolean
  scrollSpeed?: number
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  labels?: Partial<PixelMatrixBoardLabels>
}

export function PixelMatrixBoard({
  text: textProp,
  initialText = DEFAULT_MESSAGE,
  onTextChange,
  palette: paletteProp,
  defaultPalette = 'amber',
  onPaletteChange,
  readOnly = false,
  scrollSpeed = 12,
  autoplayTick,
  theme = 'dark',
  bare = false,
  labels,
}: PixelMatrixBoardProps) {
  const m: PixelMatrixBoardLabels = { ...DEFAULT_LABELS, ...labels }
  const {
    text,
    palette,
    draft,
    scrolling,
    offsetCols,
    bitmap,
    contentCols,
    animateScroll,
    setDraft,
    applyCustom,
    changePalette,
    toggleScroll,
  } = useMatrixBoard({
    text: textProp,
    initialText,
    onTextChange,
    palette: paletteProp,
    defaultPalette,
    onPaletteChange,
    scrollSpeed,
    autoplayTick,
  })

  return (
    <section
      aria-label={m.stageLabel}
      data-theme={theme}
      data-palette={palette}
      data-bare={bare ? 'true' : undefined}
      data-readonly={readOnly ? 'true' : undefined}
      className="pmb-root"
    >
      <div className="pmb-chassis">
        <div className="pmb-display-bay">
          {!bare ? (
            <>
              <span aria-hidden="true" className="pmb-bolt pmb-bolt-tl" />
              <span aria-hidden="true" className="pmb-bolt pmb-bolt-tr" />
              <span aria-hidden="true" className="pmb-bolt pmb-bolt-bl" />
              <span aria-hidden="true" className="pmb-bolt pmb-bolt-br" />
            </>
          ) : null}

          <div className="pmb-lens-frame">
            <span aria-hidden="true" className="pmb-line-bar" />
            <div className="pmb-lens">
              <div
                style={{ gridTemplateColumns: `repeat(${BOARD_COLS}, minmax(0, 1fr))` }}
                className="pmb-grid"
                role="img"
                aria-label={text}
              >
                {BOARD_CELLS.map((cell) => {
                  const lit = isMatrixCellLit(
                    bitmap,
                    contentCols,
                    cell.row,
                    cell.col,
                    offsetCols,
                    animateScroll,
                  )
                  return (
                    <span key={cell.id} data-lit={lit ? 'true' : undefined} className="pmb-led" />
                  )
                })}
              </div>
              <span aria-hidden="true" className="pmb-glass-sheen" />
            </div>
          </div>
        </div>

        {!bare && !readOnly ? (
          <MatrixMessageBar
            draft={draft}
            palette={palette}
            scrolling={scrolling}
            labels={m}
            onDraftChange={setDraft}
            onApply={applyCustom}
            onPaletteChange={changePalette}
            onToggleScroll={toggleScroll}
          />
        ) : null}
      </div>
    </section>
  )
}
