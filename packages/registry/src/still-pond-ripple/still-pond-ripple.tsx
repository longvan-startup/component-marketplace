'use client'

/**
 * Still Pond Water Ripple — Photorealistic 2D wave-equation surface over a
 * dark pebbled riverbed with live optical refraction and Fresnel specular glints.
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
import {
  DEFAULT_POND_RIPPLE_LABELS,
  type PondRippleLabels,
  pondChipClass,
} from './pond-ripple-labels'
import {
  castPondDrop,
  createPondSim,
  type PondSim,
  renderPondImage,
  stepPondWave,
} from './pond-wave-engine'

export interface StillPondRippleProps {
  damping?: number
  refraction?: number
  defaultRain?: boolean
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  labels?: Partial<PondRippleLabels>
}

export function StillPondRipple({
  damping = 97,
  refraction = 18,
  defaultRain = false,
  autoplayTick = 0,
  theme = 'dark',
  bare = false,
  labels,
}: StillPondRippleProps): ReactElement {
  const m: PondRippleLabels = { ...DEFAULT_POND_RIPPLE_LABELS, ...labels }
  const isLight = theme === 'light'
  const [rainOn, setRainOn] = useState(defaultRain)
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const simRef = useRef<PondSim | null>(null)
  const imgRef = useRef<ImageData | null>(null)
  const draggingRef = useRef(false)
  const cfgRef = useRef({ damping, refraction, rainOn })
  cfgRef.current = { damping, refraction, rainOn }
  const loopRef = useRef<{ wake: () => void; sleep: () => void } | null>(null)

  const paint = useCallback(() => {
    const canvas = canvasRef.current
    const sim = simRef.current
    if (!canvas || !sim) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    if (!imgRef.current || imgRef.current.width !== sim.w || imgRef.current.height !== sim.h) {
      canvas.width = sim.w
      canvas.height = sim.h
      imgRef.current = ctx.createImageData(sim.w, sim.h)
    }
    renderPondImage(sim, imgRef.current.data, cfgRef.current.refraction)
    ctx.putImageData(imgRef.current, 0, 0)
  }, [])

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const sim = createPondSim(216, 132)
    simRef.current = sim
    let visible = true

    const loop = createFrameLoop(() => {
      if (!visible || document.hidden) {
        loop.sleep()
        return
      }
      const active = stepPondWave(sim, cfgRef.current.damping)
      paint()
      if (!active && !cfgRef.current.rainOn) loop.sleep()
    })
    loopRef.current = loop

    if (!prefersReducedMotion()) {
      castPondDrop(sim, 0.5, 0.48, 170, 5)
      loop.wake()
    } else {
      paint()
    }

    const io = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting)
      if (!visible) loop.sleep()
    })
    io.observe(section)
    const onVis = () => {
      if (document.hidden) loop.sleep()
    }
    document.addEventListener('visibilitychange', onVis)
    return () => {
      loop.sleep()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [paint])

  useEffect(() => {
    if (!rainOn || prefersReducedMotion()) return
    const id = window.setInterval(() => {
      if (document.hidden || !simRef.current) return
      castPondDrop(simRef.current, 0.14 + Math.random() * 0.72, 0.18 + Math.random() * 0.64, 125, 4)
      loopRef.current?.wake()
    }, 950)
    return () => window.clearInterval(id)
  }, [rainOn])

  const dropCenter = useCallback(() => {
    if (!simRef.current) return
    castPondDrop(simRef.current, 0.25 + Math.random() * 0.5, 0.28 + Math.random() * 0.44, 175, 5)
    if (prefersReducedMotion()) {
      stepPondWave(simRef.current, cfgRef.current.damping)
      paint()
    } else {
      loopRef.current?.wake()
    }
  }, [paint])

  useEffect(() => {
    if (!autoplayTick) return
    dropCenter()
  }, [autoplayTick, dropCenter])

  const dropAtPointer = (
    event: PointerEvent<HTMLCanvasElement>,
    strength: number,
    radius: number,
  ) => {
    const sim = simRef.current
    if (!sim) return
    const rect = event.currentTarget.getBoundingClientRect()
    const nx = (event.clientX - rect.left) / Math.max(1, rect.width)
    const ny = (event.clientY - rect.top) / Math.max(1, rect.height)
    castPondDrop(sim, nx, ny, strength, radius)
    if (prefersReducedMotion()) {
      stepPondWave(sim, cfgRef.current.damping)
      paint()
    } else {
      loopRef.current?.wake()
    }
  }

  const calmPond = () => {
    const sim = simRef.current
    if (!sim) return
    sim.prev.fill(0)
    sim.curr.fill(0)
    setRainOn(false)
    paint()
  }

  const stopDrag = () => {
    draggingRef.current = false
  }

  if (bare) {
    return (
      <section
        ref={sectionRef}
        aria-label={m.stageLabel}
        className="relative h-full w-full select-none overflow-hidden bg-[#08151e]"
      >
        <canvas
          ref={canvasRef}
          aria-label={m.stageLabel}
          onPointerDown={(e) => {
            draggingRef.current = true
            e.currentTarget.setPointerCapture(e.pointerId)
            dropAtPointer(e, 185, 5)
          }}
          onPointerMove={(e) => draggingRef.current && dropAtPointer(e, 95, 3)}
          onPointerUp={stopDrag}
          onPointerCancel={stopDrag}
          className="block h-full w-full cursor-pointer touch-none"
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
          ? 'border-black/10 bg-[#f3f6f8] text-[#102530] shadow-[0_20px_48px_rgba(16,37,48,0.1)]'
          : 'border-white/10 bg-[#071017] text-[#e6f0f6] shadow-[0_20px_48px_rgba(0,0,0,0.5)]'
      }`}
    >
      <div
        className={`relative h-[228px] w-full max-w-[540px] overflow-hidden rounded-2xl border bg-[#08151e] sm:h-[280px] ${
          isLight
            ? 'border-black/15 shadow-[inset_0_0_20px_rgba(0,0,0,0.45)]'
            : 'border-white/10 shadow-[inset_0_0_24px_rgba(0,0,0,0.65)]'
        }`}
      >
        <canvas
          ref={canvasRef}
          aria-label={m.stageLabel}
          onPointerDown={(e) => {
            draggingRef.current = true
            e.currentTarget.setPointerCapture(e.pointerId)
            dropAtPointer(e, 185, 5)
          }}
          onPointerMove={(e) => draggingRef.current && dropAtPointer(e, 95, 3)}
          onPointerUp={stopDrag}
          onPointerCancel={stopDrag}
          className="block h-full w-full cursor-pointer touch-none"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
        />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          data-pond-drop=""
          onClick={dropCenter}
          className={pondChipClass(false, isLight)}
        >
          {m.dropBtn}
        </button>
        <button
          type="button"
          data-pond-rain=""
          aria-pressed={rainOn}
          onClick={() => setRainOn((r) => !r)}
          className={pondChipClass(rainOn, isLight)}
        >
          {rainOn ? m.rainOn : m.rainOff}
        </button>
        <button type="button" onClick={calmPond} className={pondChipClass(false, isLight)}>
          {m.clearBtn}
        </button>
      </div>
      <p
        className={`text-center font-mono text-[11px] ${
          isLight ? 'text-[#526c7b]' : 'text-[#7a909f]'
        }`}
      >
        {m.hint}
      </p>
    </section>
  )
}
