'use client'

/**
 * Pixel Ripple Grid — Full-bleed interactive 8-bit phosphor pixel matrix.
 * Pointer trails and clicks emit Manhattan-distance square waves quantized
 * to crisp brightness steps, sleeping at 0% idle CPU when inactive.
 */
import { Children, type CSSProperties, type ReactNode, useId, useState } from 'react'
import { PALETTE_ORDER, resolvePaletteTone } from './pixel-matrix-palettes'
import './pixel-ripple-grid.css'
import './pixel-ripple-dock.css'
import type { PixelRipplePalette } from './ripple-grid-math'
import { usePixelRippleCanvas } from './use-pixel-ripple-canvas'

export type { PixelRipplePalette } from './ripple-grid-math'

export interface PixelRippleGridLabels {
  stageLabel: string
  paletteCyber: string
  paletteEmerald: string
  paletteSunset: string
  paletteMono: string
  pulseBtn: string
  hint: string
}

const DEFAULT_LABELS: PixelRippleGridLabels = {
  stageLabel: 'Interactive 8-bit pixel ripple grid canvas',
  paletteCyber: 'Cyber Cyan',
  paletteEmerald: 'GameBoy',
  paletteSunset: 'Sunset 8-bit',
  paletteMono: 'Mono CRT',
  pulseBtn: 'Send wave',
  hint: 'Move or click anywhere to send square 8-bit pixel waves across the grid',
}

function getPaletteLabel(key: PixelRipplePalette, labels: PixelRippleGridLabels): string {
  switch (key) {
    case 'emerald':
      return labels.paletteEmerald
    case 'sunset':
      return labels.paletteSunset
    case 'cyber':
      return labels.paletteCyber
    case 'mono':
      return labels.paletteMono
  }
}

export interface PixelRippleGridProps {
  cellSize?: number
  waveSpeed?: number
  defaultPalette?: PixelRipplePalette
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  /** Hides the floating bottom-right palette and wave dock for clean background embedding. */
  hideControls?: boolean
  /** Optional foreground content rendered in a pointer-events-none overlay slot above the canvas. */
  children?: ReactNode
  labels?: Partial<PixelRippleGridLabels>
}

export function PixelRippleGrid({
  cellSize = 20,
  waveSpeed = 16,
  defaultPalette = 'emerald',
  autoplayTick = 0,
  theme = 'dark',
  bare = false,
  hideControls = false,
  children,
  labels,
}: PixelRippleGridProps) {
  const m: PixelRippleGridLabels = { ...DEFAULT_LABELS, ...labels }
  const isLight = theme === 'light'
  const hintId = useId()
  const [palette, setPalette] = useState<PixelRipplePalette>(defaultPalette)

  const { canvasRef, onPointer, triggerCenterPulse, onCanvasKeyDown } = usePixelRippleCanvas({
    cellSize,
    waveSpeed,
    palette,
    isLight,
    autoplayTick,
  })

  const activeTone = resolvePaletteTone(palette, isLight)
  const stageStyle = { '--prg-accent': activeTone.swatch } as CSSProperties
  const hasChildren = Children.toArray(children).length > 0

  return (
    <section
      aria-label={m.stageLabel}
      data-theme={theme}
      data-bare={bare ? 'true' : 'false'}
      data-has-children={hasChildren ? 'true' : undefined}
      style={stageStyle}
      className="prg-stage"
    >
      <canvas
        ref={canvasRef}
        tabIndex={0}
        aria-label={m.stageLabel}
        aria-describedby={hintId}
        onPointerMove={(e) => onPointer(e, false)}
        onPointerDown={(e) => onPointer(e, true)}
        onKeyDown={onCanvasKeyDown}
        className="prg-canvas"
      />
      <div className="prg-overlay" aria-hidden="true" />
      {hasChildren ? <div className="prg-content">{children}</div> : null}
      <span id={hintId} className="prg-sr-only">
        {m.hint}
      </span>

      {hideControls ? null : (
        <div className="prg-dock">
          <div className="prg-swatches">
            {PALETTE_ORDER.map((key) => {
              const active = palette === key
              const label = getPaletteLabel(key, m)
              const tone = resolvePaletteTone(key, isLight)
              const swatchStyle = { '--prg-swatch-color': tone.swatch } as CSSProperties
              return (
                <button
                  key={key}
                  type="button"
                  className="prg-swatch"
                  style={swatchStyle}
                  data-palette={key}
                  data-active={active ? 'true' : 'false'}
                  aria-label={label}
                  aria-pressed={active}
                  title={label}
                  onClick={() => setPalette(key)}
                >
                  <span className="prg-swatch-dot" aria-hidden="true" />
                </button>
              )
            })}
          </div>
          <span className="prg-divider" aria-hidden="true" />
          <button
            type="button"
            className="prg-pulse-btn"
            onClick={triggerCenterPulse}
            aria-label={m.pulseBtn}
          >
            <svg
              className="prg-pulse-icon"
              width="12"
              height="12"
              viewBox="0 0 12 12"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M6 1L11 6L6 11L1 6L6 1Z"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinejoin="miter"
              />
              <rect x="4.75" y="4.75" width="2.5" height="2.5" fill="currentColor" />
            </svg>
            <span className="prg-pulse-label">{m.pulseBtn}</span>
          </button>
        </div>
      )}
    </section>
  )
}
