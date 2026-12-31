import type { ReactElement, RefObject } from 'react'
import { formatGlobeCoords } from './sand-earth-draw'
import type { SandEarthLabels } from './sand-earth-labels'
import { type EarthPalette, getEarthPaletteTokens } from './sand-earth-palettes'

const PALETTE_ORDER: readonly EarthPalette[] = ['gold', 'earth', 'violet']

export interface SandEarthControlsProps {
  palette: EarthPalette
  theme: 'dark' | 'light'
  labels: SandEarthLabels
  coordRef: RefObject<HTMLSpanElement | null>
  initialRotY: number
  initialRotX: number
  onPaletteChange: (palette: EarthPalette) => void
  onFocusSeAsia: () => void
  onDisperse: () => void
}

function getPaletteLabel(id: EarthPalette, labels: SandEarthLabels): string {
  if (id === 'gold') return labels.paletteGold
  if (id === 'earth') return labels.paletteEarth
  return labels.paletteViolet
}

export function SandEarthControls({
  palette,
  theme,
  labels,
  coordRef,
  initialRotY,
  initialRotX,
  onPaletteChange,
  onFocusSeAsia,
  onDisperse,
}: SandEarthControlsProps): ReactElement {
  return (
    <>
      <div className="seg-corner seg-top-right">
        <fieldset className="seg-pill seg-swatches" aria-label="Globe palette">
          {PALETTE_ORDER.map((id) => {
            const tokens = getEarthPaletteTokens(id, theme)
            const active = palette === id
            const label = getPaletteLabel(id, labels)
            return (
              <button
                key={id}
                type="button"
                data-earth-palette={id}
                aria-label={label}
                aria-pressed={active}
                title={label}
                onClick={() => onPaletteChange(id)}
                className={active ? 'seg-swatch seg-swatch-active' : 'seg-swatch'}
              >
                <span className="seg-swatch-dot" style={{ backgroundColor: tokens.swatch }} />
              </button>
            )
          })}
        </fieldset>
      </div>

      <div className="seg-corner seg-bottom-left">
        <button
          type="button"
          className="seg-pill seg-coords"
          onClick={onFocusSeAsia}
          title={labels.focusVn}
          aria-label={labels.focusVn}
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            className="seg-icon"
          >
            <circle cx="8" cy="8" r="5" stroke="currentColor" strokeWidth="1.35" />
            <circle cx="8" cy="8" r="1.4" fill="currentColor" />
            <path
              d="M8 1v2.2M8 12.8V15M1 8h2.2M12.8 8H15"
              stroke="currentColor"
              strokeWidth="1.35"
              strokeLinecap="round"
            />
          </svg>
          <span ref={coordRef} className="seg-coord-text">
            {formatGlobeCoords(initialRotY, initialRotX)}
          </span>
        </button>
      </div>

      <div className="seg-corner seg-bottom-right">
        <button
          type="button"
          data-earth-scatter=""
          className="seg-pill seg-disperse"
          onClick={onDisperse}
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            className="seg-icon"
          >
            <circle cx="8" cy="8" r="1.6" fill="currentColor" />
            <circle cx="3" cy="4.2" r="1.1" fill="currentColor" opacity="0.82" />
            <circle cx="13.1" cy="3.6" r="1" fill="currentColor" opacity="0.72" />
            <circle cx="13.4" cy="11.2" r="1.2" fill="currentColor" opacity="0.85" />
            <circle cx="4.2" cy="12.6" r="1" fill="currentColor" opacity="0.7" />
            <circle cx="8.8" cy="2.1" r="0.85" fill="currentColor" opacity="0.62" />
          </svg>
          <span>{labels.disperse}</span>
        </button>
      </div>
    </>
  )
}
