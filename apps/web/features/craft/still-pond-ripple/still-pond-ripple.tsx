'use client'

/**
 * Still Pond Water Ripple — Photorealistic 2D wave-equation surface over a
 * dark pebbled riverbed with live optical refraction and Fresnel specular glints.
 */
import { type PointerEvent, useCallback, useEffect, useRef, useState } from 'react'
import { useMessages } from '../../../i18n/client'
import { createFrameLoop, prefersReducedMotion } from '../../../lib/gsap'
import {
  castPondDrop,
  createPondSim,
  type PondSim,
  renderPondImage,
  stepPondWave,
} from './pond-wave-engine'

export function StillPondRipple({
  damping = 97,
  refraction = 18,
}: {
  damping?: number
  refraction?: number
}) {
  const m = useMessages().craft.pondRipple
  const [rainOn, setRainOn] = useState(false)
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

  const dropCenter = () => {
    if (!simRef.current) return
    castPondDrop(simRef.current, 0.25 + Math.random() * 0.5, 0.28 + Math.random() * 0.44, 175, 5)
    loopRef.current?.wake()
  }

  const calmPond = () => {
    const sim = simRef.current
    if (!sim) return
    sim.prev.fill(0)
    sim.curr.fill(0)
    setRainOn(false)
    paint()
  }

  const chip = (active: boolean) =>
    `cursor-pointer whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium transition-[background-color,transform] duration-150 active:scale-[0.96] ${
      active
        ? 'border-[#bae6fd] bg-[#bae6fd] text-[#08131b]'
        : 'border-white/15 bg-white/[0.05] text-[#c7d5df] hover:bg-white/[0.11] hover:text-white'
    }`

  return (
    <section
      ref={sectionRef}
      aria-label={m.stageLabel}
      className="flex w-full select-none flex-col items-center gap-4 rounded-[22px] border border-white/10 bg-[#071017] px-3 py-5 text-[#e6f0f6] shadow-[0_20px_48px_rgba(0,0,0,0.5)] sm:px-5 sm:py-6"
    >
      <div className="relative h-[228px] w-full max-w-[540px] overflow-hidden rounded-2xl border border-white/10 bg-[#08151e] shadow-[inset_0_0_24px_rgba(0,0,0,0.65)] sm:h-[280px]">
        <canvas
          ref={canvasRef}
          aria-label={m.stageLabel}
          onPointerDown={(e) => {
            draggingRef.current = true
            e.currentTarget.setPointerCapture(e.pointerId)
            dropAtPointer(e, 185, 5)
          }}
          onPointerMove={(e) => {
            if (!draggingRef.current) return
            dropAtPointer(e, 95, 3)
          }}
          onPointerUp={() => {
            draggingRef.current = false
          }}
          onPointerCancel={() => {
            draggingRef.current = false
          }}
          className="block h-full w-full cursor-pointer touch-none"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
        />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button type="button" data-pond-drop="" onClick={dropCenter} className={chip(false)}>
          {m.dropBtn}
        </button>
        <button
          type="button"
          data-pond-rain=""
          aria-pressed={rainOn}
          onClick={() => setRainOn((r) => !r)}
          className={chip(rainOn)}
        >
          {rainOn ? m.rainOn : m.rainOff}
        </button>
        <button type="button" onClick={calmPond} className={chip(false)}>
          {m.clearBtn}
        </button>
      </div>
      <p className="text-center font-mono text-[11px] text-[#7a909f]">{m.hint}</p>
    </section>
  )
}
