'use client'

/**
 * 3D Sand Earth Globe — Unframed full-bleed celestial cartographic particle
 * globe with golden coastline grains, inertial orbit, and scatter reform.
 */
import { type ReactElement, type ReactNode, useEffect, useState } from 'react'
import type { GlobeMarker } from './earth-landmass'
import { SandEarthControls } from './sand-earth-controls'
import type { EarthPalette } from './sand-earth-draw'
import { DEFAULT_SAND_EARTH_LABELS, type SandEarthLabels } from './sand-earth-labels'
import { SE_ASIA_ROT_X, SE_ASIA_ROT_Y, useSandEarthOrbit } from './use-sand-earth-orbit'
import './sand-earth-globe.css'
import './sand-earth-controls.css'

export type { GlobeMarker } from './earth-landmass'

const AUTOPLAY_PALETTES: readonly EarthPalette[] = ['gold', 'earth', 'violet']

export interface SandEarthGlobeProps {
  spinSpeed?: number
  grainSize?: number
  defaultPalette?: EarthPalette
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  labels?: Partial<SandEarthLabels>
  markers?: readonly GlobeMarker[]
  hideControls?: boolean
  children?: ReactNode
}

export function SandEarthGlobe({
  spinSpeed = 18,
  grainSize = 18,
  defaultPalette = 'gold',
  autoplayTick = 0,
  theme = 'dark',
  bare = false,
  labels,
  markers,
  hideControls = false,
  children,
}: SandEarthGlobeProps): ReactElement {
  const m: SandEarthLabels = { ...DEFAULT_SAND_EARTH_LABELS, ...labels }
  const [palette, setPalette] = useState<EarthPalette>(defaultPalette)
  const orbit = useSandEarthOrbit({ spinSpeed, grainSize, palette, theme, markers })

  useEffect(() => {
    if (!autoplayTick) return
    if (autoplayTick % 3 === 0) orbit.disperse()
    else setPalette(AUTOPLAY_PALETTES[autoplayTick % AUTOPLAY_PALETTES.length] ?? 'gold')
  }, [autoplayTick, orbit.disperse])

  return (
    <section
      ref={orbit.sectionRef}
      data-theme={theme}
      aria-label={m.stageLabel}
      className={bare ? 'seg-stage seg-bare' : 'seg-stage'}
    >
      <canvas
        ref={orbit.canvasRef}
        tabIndex={0}
        aria-label={m.stageLabel}
        onPointerDown={orbit.onPointerDown}
        onPointerMove={orbit.onPointerMove}
        onPointerUp={orbit.stopDrag}
        onPointerCancel={orbit.stopDrag}
        onKeyDown={orbit.onKeyDown}
        className="seg-canvas"
      />
      {children != null && children !== false && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 1,
            pointerEvents: 'none',
          }}
        >
          {children}
        </div>
      )}
      {!hideControls && (
        <SandEarthControls
          palette={palette}
          theme={theme}
          labels={m}
          coordRef={orbit.coordRef}
          initialRotY={SE_ASIA_ROT_Y}
          initialRotX={SE_ASIA_ROT_X}
          onPaletteChange={setPalette}
          onFocusSeAsia={orbit.focusSeAsia}
          onDisperse={orbit.disperse}
        />
      )}
    </section>
  )
}
