'use client'

/**
 * Glyph Morph 3D Cube — Stationary isometric 3D dot-matrix cube across three
 * shaded faces. Hovering morphs dots into crisp special characters, digits, or
 * binary glyphs with damped spring decay and 0% idle CPU at rest.
 */
import {
  type PointerEvent,
  type ReactElement,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import { createFrameLoop, prefersReducedMotion } from '../_shared/frame-loop'
import { drawGlyphCubeFrame } from './glyph-cube-draw'
import {
  buildIsometricCubeDots,
  buildMountainRidgeDots,
  type CubeLatticeDot,
  type GlyphMorphShape,
  type GlyphSetMode,
} from './glyph-cube-geometry'
import { DEFAULT_GLYPH_CUBE_LABELS, type GlyphCubeLabels } from './glyph-cube-labels'

const AUTOPLAY_MODES: readonly GlyphSetMode[] = ['symbols', 'numbers', 'binary']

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
  theme = 'dark',
  bare = false,
  labels,
}: GlyphMorphCubeProps): ReactElement {
  const m: GlyphCubeLabels = { ...DEFAULT_GLYPH_CUBE_LABELS, ...labels }
  const isLight = theme === 'light'
  const [mode, setMode] = useState<GlyphSetMode>(defaultMode)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const dotsRef = useRef<CubeLatticeDot[]>([])
  const pointerRef = useRef({ x: -999, y: -999, active: false })
  const pulseRef = useRef(-1)
  const clockRef = useRef(0)
  const wasAutoplayingRef = useRef(false)
  const cfgRef = useRef({ morphRadius, mode, theme, shape })
  cfgRef.current = { morphRadius, mode, theme, shape }
  const loopRef = useRef<{ wake: () => void; sleep: () => void } | null>(null)

  const renderFrame = useCallback((step: boolean, dt = 0.016) => {
    const canvas = canvasRef.current
    if (!canvas) return false
    if (step) {
      clockRef.current += dt
      if (pulseRef.current >= 0) {
        pulseRef.current += dt * 1.45
        if (pulseRef.current > 1.35) pulseRef.current = -1
      }
    }
    return drawGlyphCubeFrame(canvas, dotsRef.current, {
      step,
      dt,
      morphRadius: cfgRef.current.morphRadius,
      mode: cfgRef.current.mode,
      pointer: pointerRef.current,
      pulse: pulseRef.current,
      clock: clockRef.current,
      theme: cfgRef.current.theme,
      shape: cfgRef.current.shape,
    })
  }, [])

  useEffect(() => {
    dotsRef.current =
      shape === 'mountain' ? buildMountainRidgeDots(density) : buildIsometricCubeDots(density)
    renderFrame(false)
  }, [density, renderFrame, shape])

  // biome-ignore lint/correctness/useExhaustiveDependencies: repaint immediately when theme switches at rest
  useEffect(() => {
    renderFrame(false)
  }, [theme, renderFrame])

  useEffect(() => {
    if (!autoplayTick) {
      if (wasAutoplayingRef.current) {
        wasAutoplayingRef.current = false
        pointerRef.current.active = false
        loopRef.current?.wake()
      }
      return
    }
    wasAutoplayingRef.current = true
    if (autoplayTick % 26 === 0) {
      setMode(AUTOPLAY_MODES[Math.floor(autoplayTick / 26) % AUTOPLAY_MODES.length] ?? 'symbols')
    }
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const angle = autoplayTick * 0.14
    pointerRef.current = {
      x: rect.width * (0.5 + Math.cos(angle) * 0.27),
      y: rect.height * (0.5 + Math.sin(angle * 1.4) * 0.24),
      active: true,
    }
    if (prefersReducedMotion()) renderFrame(true, 0.05)
    else loopRef.current?.wake()
  }, [autoplayTick, renderFrame])

  useEffect(() => {
    const loop = createFrameLoop((dt) => {
      if (!renderFrame(true, Math.min(dt, 0.05))) loop.sleep()
    })
    loopRef.current = loop
    renderFrame(false)
    const canvas = canvasRef.current
    const ro =
      canvas && typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => renderFrame(false))
        : null
    if (canvas && ro) ro.observe(canvas)
    return () => {
      loop.sleep()
      ro?.disconnect()
    }
  }, [renderFrame])

  const onMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    pointerRef.current = { x: event.clientX - rect.left, y: event.clientY - rect.top, active: true }
    if (prefersReducedMotion()) renderFrame(true, 0.05)
    else loopRef.current?.wake()
  }

  const triggerPulse = () => {
    pulseRef.current = 0
    loopRef.current?.wake()
  }

  const chip = (active: boolean) =>
    `cursor-pointer whitespace-nowrap rounded-full border px-3 py-1.5 font-mono text-[11px] font-medium transition-[background-color,transform] duration-150 active:scale-[0.96] ${
      active
        ? isLight
          ? 'border-[#18181b] bg-[#18181b] text-white'
          : 'border-[#f4f4f6] bg-[#f4f4f6] text-[#111216]'
        : isLight
          ? 'border-black/12 bg-black/[0.04] text-[#525663] hover:bg-black/[0.08] hover:text-[#18181b]'
          : 'border-white/15 bg-white/[0.04] text-[#b4b8c6] hover:bg-white/[0.1] hover:text-white'
    }`

  if (bare) {
    return (
      <section
        aria-label={m.stageLabel}
        className={`relative w-full select-none ${
          shape === 'mountain' ? 'h-[260px] sm:h-[320px]' : 'h-[340px] sm:h-[400px]'
        }`}
      >
        <canvas
          ref={canvasRef}
          aria-label={m.stageLabel}
          onPointerMove={onMove}
          onPointerDown={(e) => {
            onMove(e)
            triggerPulse()
          }}
          onPointerLeave={() => {
            pointerRef.current.active = false
            loopRef.current?.wake()
          }}
          className="block h-full w-full cursor-crosshair touch-none"
        />
      </section>
    )
  }

  return (
    <section
      aria-label={m.stageLabel}
      className={`flex w-full select-none flex-col items-center gap-4 rounded-[22px] border px-3 py-5 transition-colors duration-200 sm:px-5 sm:py-6 ${
        isLight
          ? 'border-black/10 bg-[#faf9f6] text-[#18181b] shadow-[0_20px_48px_rgba(24,24,27,0.09)]'
          : 'border-white/10 bg-[#111218] text-[#f4f4f6] shadow-[0_20px_48px_rgba(0,0,0,0.45)]'
      }`}
    >
      <div className="relative h-[248px] w-full max-w-[440px] sm:h-[296px]">
        <canvas
          ref={canvasRef}
          aria-label={m.stageLabel}
          onPointerMove={onMove}
          onPointerDown={(e) => {
            onMove(e)
            triggerPulse()
          }}
          onPointerLeave={() => {
            pointerRef.current.active = false
            loopRef.current?.wake()
          }}
          className="block h-full w-full cursor-crosshair touch-none"
        />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
        <button
          type="button"
          data-cube-mode="symbols"
          onClick={() => setMode('symbols')}
          className={chip(mode === 'symbols')}
        >
          {m.modeSymbols}
        </button>
        <button
          type="button"
          data-cube-mode="numbers"
          onClick={() => setMode('numbers')}
          className={chip(mode === 'numbers')}
        >
          {m.modeNumbers}
        </button>
        <button
          type="button"
          data-cube-mode="binary"
          onClick={() => setMode('binary')}
          className={chip(mode === 'binary')}
        >
          {m.modeBinary}
        </button>
        <button type="button" data-cube-pulse="" onClick={triggerPulse} className={chip(false)}>
          {m.pulse}
        </button>
      </div>
      <p className="text-center font-mono text-[11px] text-[#7c8192]">{m.hint}</p>
    </section>
  )
}
