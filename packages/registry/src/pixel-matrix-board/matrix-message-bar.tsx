'use client'

import { PALETTE_OPTIONS, type PixelMatrixBoardLabels } from './matrix-config'
import type { MatrixPaletteId } from './matrix-font'

interface MatrixMessageBarProps {
  draft: string
  palette: MatrixPaletteId
  scrolling: boolean
  labels: PixelMatrixBoardLabels
  onDraftChange: (value: string) => void
  onApply: () => void
  onPaletteChange: (palette: MatrixPaletteId) => void
  onToggleScroll: () => void
}

/** Compact anodized operator bar for live messages, LED phosphor pips, and scroll toggle. */
export function MatrixMessageBar({
  draft,
  palette,
  scrolling,
  labels,
  onDraftChange,
  onApply,
  onPaletteChange,
  onToggleScroll,
}: MatrixMessageBarProps) {
  return (
    <div className="pmb-rail">
      <div className="pmb-input-group">
        <input
          type="text"
          value={draft}
          maxLength={40}
          aria-label={labels.inputPlaceholder}
          placeholder={labels.inputPlaceholder}
          onChange={(event) => onDraftChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') onApply()
          }}
          className="pmb-input"
        />
        <button type="button" onClick={onApply} className="pmb-apply-btn">
          {labels.applyBtn}
        </button>
      </div>

      <span aria-hidden="true" className="pmb-divider" />

      <div className="pmb-controls">
        <fieldset className="pmb-pips" aria-label="LED phosphor color">
          {PALETTE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-label={opt.label}
              aria-pressed={palette === opt.id}
              onClick={() => onPaletteChange(opt.id)}
              className="pmb-pip"
            >
              <span
                aria-hidden="true"
                style={{ backgroundColor: opt.swatch }}
                className="pmb-pip-dot"
              />
            </button>
          ))}
        </fieldset>

        <button
          type="button"
          aria-pressed={scrolling}
          onClick={onToggleScroll}
          className="pmb-toggle"
        >
          <span aria-hidden="true" className="pmb-toggle-led" />
          <span>{scrolling ? labels.scrollOn : labels.scrollOff}</span>
        </button>
      </div>
    </div>
  )
}
