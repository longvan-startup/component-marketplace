'use client'

/**
 * Fluid Ink Ribbon — Interactive floating cobalt silk ink suspended in dark
 * water via GPU GLSL domain-warped shader (with zero-dep Canvas2D fallback).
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
import { DEFAULT_FLUID_INK_LABELS, type FluidInkLabels } from './fluid-ink-labels'
import { createFluidInkRenderer, type InkPaletteId } from './fluid-ink-shader'

const AUTOPLAY_PALETTES: readonly InkPaletteId[] = ['cobalt', 'indigo', 'teal']

export interface FluidInkRibbonProps {
  flowSpeed?: number
  swirl?: number
  defaultPalette?: InkPaletteId
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  labels?: Partial<FluidInkLabels>
}

export function FluidInkRibbon({
  flowSpeed = 42,
  swirl = 62,
  defaultPalette = 'cobalt',
  autoplayTick = 0,
  theme = 'dark',
  bare = false,
  labels,
}: FluidInkRibbonProps): ReactElement {
  const m: FluidInkLabels = { ...DEFAULT_FLUID_INK_LABELS, ...labels }
  const isLight = theme === 'light'
  const [palette, setPalette] = useState<InkPaletteId>(defaultPalette)
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stateRef = useRef({
    time: 1.4,
    mx: 0.5,
    my: 0.5,
    tx: 0.5,
    ty: 0.5,
    impulse: 0.35,
  })
  const cfgRef = useRef({ flowSpeed, swirl, palette, theme })
  cfgRef.current = { flowSpeed, swirl, palette, theme }

  const injectPulse = useCallback(() => {
    stateRef.current.tx = 0.25 + Math.random() * 0.5
    stateRef.current.ty = 0.25 + Math.random() * 0.5
    stateRef.current.impulse = 1.45
  }, [])

  useEffect(() => {
    if (!autoplayTick) return
    setPalette(AUTOPLAY_PALETTES[autoplayTick % AUTOPLAY_PALETTES.length] ?? 'cobalt')
    injectPulse()
  }, [autoplayTick, injectPulse])

  useEffect(() => {
    const canvas = canvasRef.current
    const section = sectionRef.current
    if (!canvas || !section) return
    const renderer = createFluidInkRenderer(canvas)
    const reduced = prefersReducedMotion()
    let visible = true

    const syncSize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.max(1, Math.round(rect.width * dpr))
      canvas.height = Math.max(1, Math.round(rect.height * dpr))
    }

    const paint = () => {
      const s = stateRef.current
      renderer.draw({
        time: s.time,
        mx: s.mx,
        my: s.my,
        impulse: s.impulse,
        swirl: cfgRef.current.swirl,
        palette: cfgRef.current.palette,
        light: cfgRef.current.theme === 'light',
      })
    }

    const loop = createFrameLoop((dt) => {
      const s = stateRef.current
      const clamped = Math.min(dt, 0.05)
      s.time += clamped * (0.2 + (cfgRef.current.flowSpeed / 100) * 1.15)
      s.mx += (s.tx - s.mx) * 0.09
      s.my += (s.ty - s.my) * 0.09
      s.impulse = Math.max(0.18, s.impulse * 0.965)
      paint()
    })

    const sync = () => {
      syncSize()
      if (reduced) {
        paint()
        return
      }
      if (visible && !document.hidden) loop.wake()
      else loop.sleep()
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting)
      sync()
    })
    io.observe(section)
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(sync) : null
    ro?.observe(canvas)
    document.addEventListener('visibilitychange', sync)
    sync()
    return () => {
      loop.sleep()
      io.disconnect()
      ro?.disconnect()
      document.removeEventListener('visibilitychange', sync)
      renderer.dispose()
    }
  }, [])

  const onMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    stateRef.current.tx = Math.max(
      0,
      Math.min(1, (event.clientX - rect.left) / Math.max(1, rect.width)),
    )
    stateRef.current.ty = Math.max(
      0,
      Math.min(1, (event.clientY - rect.top) / Math.max(1, rect.height)),
    )
    stateRef.current.impulse = Math.min(1.35, stateRef.current.impulse + 0.14)
  }

  const chip = (active: boolean) =>
    `cursor-pointer whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium transition-[background-color,transform] duration-150 active:scale-[0.96] ${
      active
        ? isLight
          ? 'border-[#1e1b4b] bg-[#1e1b4b] text-white'
          : 'border-[#e0e7ff] bg-[#e0e7ff] text-[#070a1c]'
        : isLight
          ? 'border-black/12 bg-black/[0.04] text-[#434a66] hover:bg-black/[0.08] hover:text-[#111827]'
          : 'border-white/15 bg-white/[0.05] text-[#c7ceea] hover:bg-white/[0.11] hover:text-white'
    }`

  if (bare) {
    return (
      <section
        ref={sectionRef}
        aria-label={m.stageLabel}
        className="relative h-full w-full select-none overflow-hidden"
      >
        <canvas
          ref={canvasRef}
          aria-label={m.stageLabel}
          onPointerMove={onMove}
          onPointerDown={(e) => {
            onMove(e)
            stateRef.current.impulse = 1.45
          }}
          className="block h-full w-full cursor-crosshair touch-none"
        />
      </section>
    )
  }

  return (
    <section
      ref={sectionRef}
      aria-label={m.stageLabel}
      className={`flex w-full select-none flex-col items-center gap-4 rounded-[22px] border px-3 py-5 transition-colors duration-200 sm:px-5 sm:py-6 ${
        isLight
          ? 'border-black/10 bg-[#f6f7fc] text-[#111827] shadow-[0_20px_48px_rgba(30,27,75,0.09)]'
          : 'border-white/10 bg-[#05060f] text-[#eef1ff] shadow-[0_20px_48px_rgba(0,0,0,0.52)]'
      }`}
    >
      <div
        className={`relative h-[232px] w-full max-w-[540px] overflow-hidden rounded-2xl border sm:h-[280px] ${
          isLight ? 'border-black/10 bg-[#f4f6fc]' : 'border-white/12 bg-[#04050c]'
        }`}
      >
        <canvas
          ref={canvasRef}
          aria-label={m.stageLabel}
          onPointerMove={onMove}
          onPointerDown={(e) => {
            onMove(e)
            stateRef.current.impulse = 1.45
          }}
          className="block h-full w-full cursor-crosshair touch-none"
        />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
        <button
          type="button"
          data-ink-palette="cobalt"
          onClick={() => setPalette('cobalt')}
          className={chip(palette === 'cobalt')}
        >
          {m.paletteCobalt}
        </button>
        <button
          type="button"
          data-ink-palette="indigo"
          onClick={() => setPalette('indigo')}
          className={chip(palette === 'indigo')}
        >
          {m.paletteObsidian}
        </button>
        <button
          type="button"
          data-ink-palette="teal"
          onClick={() => setPalette('teal')}
          className={chip(palette === 'teal')}
        >
          {m.paletteEmerald}
        </button>
        <button type="button" data-ink-inject="" onClick={injectPulse} className={chip(false)}>
          {m.injectBtn}
        </button>
      </div>
      <p className="text-center font-mono text-[11px] text-[#7c85a6]">{m.hint}</p>
    </section>
  )
}
