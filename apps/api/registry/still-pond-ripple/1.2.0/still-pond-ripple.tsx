'use client'

/**
 * Still Pond Ripple — Edge-to-edge Japanese stone-garden reflection pool over
 * wet river pebbles with optical wave refraction, caustic shimmer, and a quiet
 * floating rain toggle. Sleeps to zero idle work when water settles.
 */
import { type PointerEvent, type ReactElement, type ReactNode, useRef, useState } from 'react'
import { PondControls } from './pond-controls'
import { DEFAULT_POND_RIPPLE_LABELS, type PondRippleLabels } from './pond-ripple-labels'
import { usePondSim } from './use-pond-sim'
import './still-pond-ripple.css'

export interface StillPondRippleProps {
  damping?: number
  refraction?: number
  defaultRain?: boolean
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  hideControls?: boolean
  children?: ReactNode
  labels?: Partial<PondRippleLabels>
}

export function StillPondRipple({
  damping = 97,
  refraction = 18,
  defaultRain = false,
  autoplayTick = 0,
  theme = 'dark',
  bare = false,
  hideControls = false,
  children,
  labels,
}: StillPondRippleProps): ReactElement {
  const m: PondRippleLabels = { ...DEFAULT_POND_RIPPLE_LABELS, ...labels }
  const [rainOn, setRainOn] = useState(defaultRain)
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const draggingRef = useRef(false)
  const hasChildren =
    children !== null && children !== undefined && typeof children !== 'boolean' && children !== ''

  const { dropRipple, dropAt, clearWaves } = usePondSim({
    sectionRef,
    canvasRef,
    damping,
    refraction,
    rainOn,
    isLight: theme === 'light',
    autoplayTick,
  })

  const castAtPointer = (event: PointerEvent<HTMLCanvasElement>, power: number, radius: number) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const nx = (event.clientX - rect.left) / Math.max(1, rect.width)
    const ny = (event.clientY - rect.top) / Math.max(1, rect.height)
    dropAt(nx, ny, power, radius)
  }

  const calmPond = () => {
    setRainOn(false)
    clearWaves()
  }

  const stopDrag = () => {
    draggingRef.current = false
  }

  return (
    <section
      ref={sectionRef}
      data-theme={theme}
      aria-label={m.stageLabel}
      className={`spr-root min-h-[340px] w-full${bare ? ' spr-bare' : ''}`}
    >
      <canvas
        ref={canvasRef}
        aria-label={m.stageLabel}
        onPointerDown={(e) => {
          draggingRef.current = true
          e.currentTarget.setPointerCapture(e.pointerId)
          castAtPointer(e, 185, 5)
        }}
        onPointerMove={(e) => draggingRef.current && castAtPointer(e, 92, 3)}
        onPointerUp={stopDrag}
        onPointerCancel={stopDrag}
        className={hasChildren ? 'spr-canvas absolute inset-0' : 'spr-canvas'}
      />
      <div aria-hidden="true" className="spr-optics" />
      {hasChildren && (
        <div
          data-pond-overlay=""
          className="pointer-events-none relative z-[1] h-full min-h-[340px] w-full"
        >
          {children}
        </div>
      )}
      {!hideControls && (
        <PondControls
          labels={m}
          rainOn={rainOn}
          onDrop={dropRipple}
          onToggleRain={() => setRainOn((r) => !r)}
          onCalm={calmPond}
        />
      )}
    </section>
  )
}
