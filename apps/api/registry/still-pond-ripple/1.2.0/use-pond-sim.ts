import { type RefObject, useCallback, useEffect, useRef } from 'react'
import { createFrameLoop, prefersReducedMotion } from '@/lib/luva/frame-loop'
import {
  castPondDrop,
  createPondSim,
  type PondSim,
  renderPondImage,
  resolvePondGrid,
  seedPondRipples,
  stepPondWave,
} from './pond-wave-engine'

interface UsePondSimOptions {
  sectionRef: RefObject<HTMLElement | null>
  canvasRef: RefObject<HTMLCanvasElement | null>
  damping: number
  refraction: number
  rainOn: boolean
  isLight: boolean
  autoplayTick: number
}

export function usePondSim({
  sectionRef,
  canvasRef,
  damping,
  refraction,
  rainOn,
  isLight,
  autoplayTick,
}: UsePondSimOptions) {
  const simRef = useRef<PondSim | null>(null)
  const imgRef = useRef<ImageData | null>(null)
  const cfgRef = useRef({ damping, refraction, rainOn, isLight })
  cfgRef.current = { damping, refraction, rainOn, isLight }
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
    renderPondImage(sim, imgRef.current.data, cfgRef.current.refraction, cfgRef.current.isLight)
    ctx.putImageData(imgRef.current, 0, 0)
  }, [canvasRef])

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const init = resolvePondGrid(section.clientWidth || 640, section.clientHeight || 360)
    let sim = createPondSim(init[0], init[1], isLight)
    simRef.current = sim
    let visible = true

    const loop = createFrameLoop(() => {
      if (!visible || document.hidden || !simRef.current) {
        loop.sleep()
        return
      }
      const active = stepPondWave(simRef.current, cfgRef.current.damping)
      paint()
      if (!active && !cfgRef.current.rainOn) loop.sleep()
    })
    loopRef.current = loop
    seedPondRipples(sim, cfgRef.current.damping)
    paint()
    if (!prefersReducedMotion()) loop.wake()

    const ro = new ResizeObserver((entries) => {
      const box = entries[0]?.contentRect
      if (!box) return
      const [nw, nh] = resolvePondGrid(box.width, box.height)
      if (Math.abs(nw - sim.w) < 18 && Math.abs(nh - sim.h) < 14) return
      sim = createPondSim(nw, nh, cfgRef.current.isLight)
      simRef.current = sim
      seedPondRipples(sim, cfgRef.current.damping)
      paint()
      if (!prefersReducedMotion() && visible) loop.wake()
    })
    ro.observe(section)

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
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [isLight, paint, sectionRef])

  useEffect(() => {
    if (!rainOn || prefersReducedMotion()) return
    const id = window.setInterval(() => {
      if (document.hidden || !simRef.current) return
      const nx = 0.1 + Math.random() * 0.78
      const ny = 0.12 + Math.random() * 0.72
      castPondDrop(simRef.current, nx, ny, 115 + Math.random() * 45, 3 + Math.round(Math.random()))
      loopRef.current?.wake()
    }, 820)
    return () => window.clearInterval(id)
  }, [rainOn])

  const nudgeWave = useCallback(() => {
    if (prefersReducedMotion()) {
      if (simRef.current) stepPondWave(simRef.current, cfgRef.current.damping)
      paint()
    } else {
      loopRef.current?.wake()
    }
  }, [paint])

  const dropRipple = useCallback(() => {
    if (!simRef.current) return
    castPondDrop(simRef.current, 0.22 + Math.random() * 0.56, 0.24 + Math.random() * 0.5, 178, 5)
    nudgeWave()
  }, [nudgeWave])

  useEffect(() => {
    if (autoplayTick) dropRipple()
  }, [autoplayTick, dropRipple])

  const dropAt = useCallback(
    (nx: number, ny: number, power: number, radius: number) => {
      if (!simRef.current) return
      castPondDrop(simRef.current, nx, ny, power, radius)
      nudgeWave()
    },
    [nudgeWave],
  )

  const clearWaves = useCallback(() => {
    if (!simRef.current) return
    simRef.current.prev.fill(0)
    simRef.current.curr.fill(0)
    paint()
  }, [paint])

  return { dropRipple, dropAt, clearWaves }
}
