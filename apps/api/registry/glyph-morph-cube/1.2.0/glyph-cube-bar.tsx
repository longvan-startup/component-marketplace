'use client'

import type { ReactElement } from 'react'
import type { GlyphSetMode } from './glyph-cube-geometry'
import type { GlyphCubeLabels } from './glyph-cube-labels'
import './glyph-morph-cube-bar.css'

export interface GlyphCubeBarProps {
  mode: GlyphSetMode
  onModeChange: (next: GlyphSetMode) => void
  onPulse: () => void
  labels: GlyphCubeLabels
}

export function GlyphCubeBar({
  mode,
  onModeChange,
  onPulse,
  labels,
}: GlyphCubeBarProps): ReactElement {
  const modes: readonly { key: GlyphSetMode; label: string }[] = [
    { key: 'symbols', label: labels.modeSymbols },
    { key: 'numbers', label: labels.modeNumbers },
    { key: 'binary', label: labels.modeBinary },
  ]

  return (
    <div className="gmc-bar">
      <div className="gmc-modes">
        {modes.map((item) => {
          const active = mode === item.key
          return (
            <button
              key={item.key}
              type="button"
              data-cube-mode={item.key}
              aria-pressed={active}
              onClick={() => onModeChange(item.key)}
              className={active ? 'gmc-btn gmc-btn--active' : 'gmc-btn'}
            >
              <span className="gmc-pip" aria-hidden="true" />
              {item.label}
            </button>
          )
        })}
      </div>
      <button type="button" data-cube-pulse="" onClick={onPulse} className="gmc-pulse">
        <svg className="gmc-pulse-icon" viewBox="0 0 12 12" fill="none" aria-hidden="true">
          <path d="M2 10L10 2" stroke="currentColor" strokeWidth="1.4" />
          <path d="M4.5 2H10V7.5" stroke="currentColor" strokeWidth="1.4" />
        </svg>
        {labels.pulse}
      </button>
    </div>
  )
}
