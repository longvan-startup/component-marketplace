'use client'

/**
 * 3D Sand Earth Globe — Over 1,800 sand grains sampled onto true continental
 * coastlines on a rotatable 3D sphere with inertial orbit and 3D scatter reform.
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
import { applyGlobeDrag, buildEarthSandParticles, type SandEarthGrain } from './earth-landmass'
import { drawSandEarthFrame, type EarthPalette, scatterEarthGrains } from './sand-earth-draw'
import { DEFAULT_SAND_EARTH_LABELS, type SandEarthLabels } from './sand-earth-labels'

/** Initial rotation putting East Asia / Vietnam / India / Australia centered in view. */
const SE_ASIA_ROT_Y = 1.78
const SE_ASIA_ROT_X = 0.22
const AUTOPLAY_PALETTES: readonly EarthPalette[] = ['gold', 'earth', 'violet']
const CHIP_BASE =
  'cursor-pointer whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium transition-[background-color,transform] duration-150 active:scale-[0.96]'
const chip = (active: boolean, isLight: boolean) =>
  `${CHIP_BASE} ${
    active
      ? isLight
        ? 'border-[#18181b] bg-[#18181b] text-white'
        : 'border-[#f4f4f6] bg-[#f4f4f6] text-[#0c0d12]'
      : isLight
        ? 'border-black/12 bg-black/[0.04] text-[#525663] hover:bg-black/[0.08] hover:text-[#18181b]'
        : 'border-white/15 bg-white/[0.04] text-[#c2c6d1] hover:bg-white/[0.1] hover:text-white'
  }`

export interface SandEarthGlobeProps {
  spinSpeed?: number
  grainSize?: number
  defaultPalette?: EarthPalette
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  labels?: Partial<SandEarthLabels>
}

export function SandEarthGlobe({
  spinSpeed = 18,
  grainSize = 18,
  defaultPalette = 'gold',
  autoplayTick = 0,
  theme = 'dark',
  bare = false,
  labels,
}: SandEarthGlobeProps): ReactElement {
  const m: SandEarthLabels = { ...DEFAULT_SAND_EARTH_LABELS, ...labels }
  const isLight = theme === 'light'
  const [palette, setPalette] = useState<EarthPalette>(defaultPalette)
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const grainsRef = useRef<SandEarthGrain[] | null>(null)
  const orbitRef = useRef({
    rotY: SE_ASIA_ROT_Y,
    rotX: SE_ASIA_ROT_X,
    velY: 0,
    targetY: null as number | null,
    targetX: null as number | null,
    dragging: false,
    lastX: 0,
    lastY: 0,
  })
  const cfgRef = useRef({ spinSpeed, grainSize, palette, theme })
  cfgRef.current = { spinSpeed, grainSize, palette, theme }

  const getGrains = useCallback(() => {
    if (!grainsRef.current) grainsRef.current = buildEarthSandParticles()
    return grainsRef.current
  }, [])

  useEffect(() => {
    if (!autoplayTick) return
    if (autoplayTick % 3 === 0) scatterEarthGrains(getGrains())
    else setPalette(AUTOPLAY_PALETTES[autoplayTick % AUTOPLAY_PALETTES.length] ?? 'gold')
  }, [autoplayTick, getGrains])

  useEffect(() => {
    const canvas = canvasRef.current
    const section = sectionRef.current
    if (!canvas || !section) return
    const grains = getGrains()
    const reduced = prefersReducedMotion()
    let visible = true

    const renderOnce = (stepPhysics: boolean) => {
      drawSandEarthFrame(canvas, grains, {
        rotY: orbitRef.current.rotY,
        rotX: orbitRef.current.rotX,
        palette: cfgRef.current.palette,
        grainSize: cfgRef.current.grainSize,
        stepPhysics,
        theme: cfgRef.current.theme,
      })
    }

    const loop = createFrameLoop((dt) => {
      const o = orbitRef.current
      const clamped = Math.min(dt, 0.05)
      if (!o.dragging) {
        if (o.targetY !== null && o.targetX !== null) {
          o.rotY += (o.targetY - o.rotY) * 0.12
          o.rotX += (o.targetX - o.rotX) * 0.12
          if (Math.abs(o.targetY - o.rotY) < 0.01 && Math.abs(o.targetX - o.rotX) < 0.01) {
            o.targetY = null
            o.targetX = null
          }
        } else {
          const baseSpin = (cfgRef.current.spinSpeed / 100) * 0.65
          o.velY += (baseSpin - o.velY) * 0.06
          o.rotY += o.velY * clamped
        }
      }
      renderOnce(true)
    })

    const sync = () => {
      if (reduced) {
        renderOnce(false)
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
    const ro =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => renderOnce(false)) : null
    ro?.observe(canvas)
    document.addEventListener('visibilitychange', sync)
    sync()
    return () => {
      loop.sleep()
      io.disconnect()
      ro?.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }, [getGrains])

  const scatterSand = () => scatterEarthGrains(getGrains())

  const focusSeAsia = () => {
    orbitRef.current.targetY = SE_ASIA_ROT_Y
    orbitRef.current.targetX = SE_ASIA_ROT_X
    orbitRef.current.velY = 0
  }

  const onDown = (event: PointerEvent<HTMLCanvasElement>) => {
    const o = orbitRef.current
    Object.assign(o, {
      dragging: true,
      targetY: null,
      targetX: null,
      lastX: event.clientX,
      lastY: event.clientY,
    })
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const onMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const o = orbitRef.current
    if (!o.dragging) return
    const next = applyGlobeDrag(o.rotY, o.rotX, event.clientX - o.lastX, event.clientY - o.lastY)
    Object.assign(o, {
      lastX: event.clientX,
      lastY: event.clientY,
      rotY: next.rotY,
      velY: next.velY,
      rotX: next.rotX,
    })
  }

  const stopDrag = () => {
    orbitRef.current.dragging = false
  }

  if (bare) {
    return (
      <section
        ref={sectionRef}
        aria-label={m.stageLabel}
        className="relative h-[340px] w-full select-none sm:h-[420px]"
      >
        <canvas
          ref={canvasRef}
          aria-label={m.stageLabel}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={stopDrag}
          onPointerCancel={stopDrag}
          className="block h-full w-full cursor-grab touch-none active:cursor-grabbing"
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
          ? 'border-black/10 bg-[#f8f7f3] text-[#18181b] shadow-[0_20px_48px_rgba(24,24,27,0.1)]'
          : 'border-white/10 bg-[#0b0d14] text-[#f4f4f6] shadow-[0_20px_48px_rgba(0,0,0,0.48)]'
      }`}
    >
      <div className="relative h-[250px] w-full max-w-[440px] sm:h-[300px]">
        <canvas
          ref={canvasRef}
          aria-label={m.stageLabel}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={stopDrag}
          onPointerCancel={stopDrag}
          className="block h-full w-full cursor-grab touch-none active:cursor-grabbing"
        />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
        {(
          [
            ['gold', m.paletteGold],
            ['earth', m.paletteEarth],
            ['violet', m.paletteViolet],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            data-earth-palette={id}
            onClick={() => setPalette(id)}
            className={chip(palette === id, isLight)}
          >
            {label}
          </button>
        ))}
        <button type="button" onClick={focusSeAsia} className={chip(false, isLight)}>
          {m.focusVn}
        </button>
        <button
          type="button"
          data-earth-scatter=""
          onClick={scatterSand}
          className={chip(false, isLight)}
        >
          {m.disperse}
        </button>
      </div>
      <p
        className={`text-center font-mono text-[11px] ${
          isLight ? 'text-[#6c707e]' : 'text-[#7c8294]'
        }`}
      >
        {m.hint}
      </p>
    </section>
  )
}
