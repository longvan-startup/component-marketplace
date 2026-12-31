'use client'

import { type ReactElement, useState } from 'react'
import { GlyphCubeBar } from './glyph-cube-bar'
import type { GlyphMorphShape, GlyphSetMode } from './glyph-cube-geometry'
import { DEFAULT_GLYPH_CUBE_LABELS, type GlyphCubeLabels } from './glyph-cube-labels'
import { useGlyphCubeEngine } from './use-glyph-cube-engine'
import './glyph-morph-cube.css'

export interface GlyphMorphCubeProps {
  morphRadius?: number
  density?: number
  shape?: GlyphMorphShape
  defaultMode?: GlyphSetMode
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  labels?: Partial<GlyphCubeLabels>
}

export function GlyphMorphCube({
  morphRadius = 86,
  density = 11,
  shape = 'cube',
  defaultMode = 'symbols',
  autoplayTick = 0,
  theme = 'light',
  bare = false,
  labels,
}: GlyphMorphCubeProps): ReactElement {
  const m: GlyphCubeLabels = { ...DEFAULT_GLYPH_CUBE_LABELS, ...labels }
  const [mode, setMode] = useState<GlyphSetMode>(defaultMode)
  const { canvasRef, onMove, onLeave, triggerPulse } = useGlyphCubeEngine({
    morphRadius,
    density,
    shape,
    mode,
    theme,
    autoplayTick,
    onModeChange: setMode,
  })

  const canvasNode = (
    <canvas
      ref={canvasRef}
      aria-label={m.stageLabel}
      onPointerMove={onMove}
      onPointerDown={(e) => {
        onMove(e)
        triggerPulse()
      }}
      onPointerLeave={onLeave}
      className="gmc-canvas"
    />
  )

  if (bare) {
    return (
      <section
        aria-label={m.stageLabel}
        data-theme={theme}
        className={shape === 'mountain' ? 'gmc-bare gmc-bare--mountain' : 'gmc-bare'}
      >
        {canvasNode}
      </section>
    )
  }

  return (
    <section aria-label={m.stageLabel} data-theme={theme} className="gmc-frame">
      <div className={shape === 'mountain' ? 'gmc-stage gmc-stage--mountain' : 'gmc-stage'}>
        <span className="gmc-mark gmc-mark--tl" aria-hidden="true" />
        <span className="gmc-mark gmc-mark--tr" aria-hidden="true" />
        <span className="gmc-mark gmc-mark--bl" aria-hidden="true" />
        <span className="gmc-mark gmc-mark--br" aria-hidden="true" />
        {canvasNode}
      </div>
      <GlyphCubeBar mode={mode} onModeChange={setMode} onPulse={triggerPulse} labels={m} />
    </section>
  )
}
