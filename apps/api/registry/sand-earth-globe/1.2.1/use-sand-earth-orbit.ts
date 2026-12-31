import { type KeyboardEvent, type PointerEvent, useCallback, useEffect, useRef } from 'react'
import { createFrameLoop, prefersReducedMotion } from '@/lib/luva/frame-loop'
import {
  applyGlobeDrag,
  buildEarthSandParticles,
  buildMarkerKey,
  type GlobeMarker,
  replaceBeaconGrains,
  type SandEarthGrain,
} from './earth-landmass'
import {
  drawSandEarthFrame,
  type EarthPalette,
  formatGlobeCoords,
  scatterEarthGrains,
} from './sand-earth-draw'

/** Initial rotation framing East Asia, Vietnam, India, and Australia in view. */
export const SE_ASIA_ROT_Y = 1.78
export const SE_ASIA_ROT_X = 0.22

export function useSandEarthOrbit(cfg: {
  spinSpeed: number
  grainSize: number
  palette: EarthPalette
  theme: 'dark' | 'light'
  bare?: boolean
  markers?: readonly GlobeMarker[]
}) {
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const coordRef = useRef<HTMLSpanElement>(null)
  const lastCoordRef = useRef('')
  const markersKey = buildMarkerKey(cfg.markers)
  const lastMarkersKeyRef = useRef(markersKey)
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
  const cfgRef = useRef(cfg)
  cfgRef.current = cfg

  const getGrains = useCallback(() => {
    grainsRef.current ??= buildEarthSandParticles(cfgRef.current.markers)
    return grainsRef.current
  }, [])

  const drawNow = useCallback(
    (
      stepPhysics: boolean,
      palette = cfgRef.current.palette,
      grainSize = cfgRef.current.grainSize,
      theme = cfgRef.current.theme,
      bare = cfgRef.current.bare,
    ) => {
      const canvas = canvasRef.current
      if (!canvas) return
      const { rotY, rotX } = orbitRef.current
      drawSandEarthFrame(canvas, getGrains(), {
        rotY,
        rotX,
        palette,
        grainSize,
        stepPhysics,
        theme,
        bare,
      })
      const next = formatGlobeCoords(rotY, rotX)
      if (coordRef.current && next !== lastCoordRef.current) {
        lastCoordRef.current = next
        coordRef.current.textContent = next
      }
    },
    [getGrains],
  )

  useEffect(() => {
    const canvas = canvasRef.current
    const section = sectionRef.current
    if (!canvas || !section) return
    const reduced = prefersReducedMotion()
    let visible = true

    const loop = createFrameLoop((dt) => {
      const o = orbitRef.current
      const clamped = Math.min(dt, 0.05)
      if (!o.dragging) {
        if (o.targetY !== null && o.targetX !== null) {
          o.rotY += (o.targetY - o.rotY) * 0.12
          o.rotX += (o.targetX - o.rotX) * 0.12
          if (Math.abs(o.targetY - o.rotY) < 0.01 && Math.abs(o.targetX - o.rotX) < 0.01) {
            Object.assign(o, { targetY: null, targetX: null })
          }
        } else {
          o.velY += ((cfgRef.current.spinSpeed / 100) * 0.65 - o.velY) * 0.06
          o.rotY += o.velY * clamped
        }
      }
      drawNow(true)
    })

    const sync = () =>
      reduced ? drawNow(false) : visible && !document.hidden ? loop.wake() : loop.sleep()
    const io = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting)
      sync()
    })
    io.observe(section)
    const ro =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => drawNow(false)) : null
    ro?.observe(canvas)
    document.addEventListener('visibilitychange', sync)
    sync()
    return () => {
      loop.sleep()
      io.disconnect()
      ro?.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }, [drawNow])

  useEffect(() => {
    if (lastMarkersKeyRef.current !== markersKey) {
      replaceBeaconGrains(getGrains(), cfgRef.current.markers)
      lastMarkersKeyRef.current = markersKey
    }
    drawNow(false, cfg.palette, cfg.grainSize, cfg.theme, cfg.bare)
  }, [cfg.palette, cfg.theme, cfg.grainSize, cfg.bare, markersKey, getGrains, drawNow])

  const focusSeAsia = () => {
    const o = orbitRef.current
    Object.assign(o, { targetY: SE_ASIA_ROT_Y, targetX: SE_ASIA_ROT_X, velY: 0 })
    if (prefersReducedMotion()) {
      Object.assign(o, { rotY: SE_ASIA_ROT_Y, rotX: SE_ASIA_ROT_X })
      drawNow(false)
    }
  }

  const disperse = useCallback(() => scatterEarthGrains(getGrains()), [getGrains])

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    Object.assign(orbitRef.current, {
      dragging: true,
      targetY: null,
      targetX: null,
      lastX: event.clientX,
      lastY: event.clientY,
    })
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const o = orbitRef.current
    if (!o.dragging) return
    const next = applyGlobeDrag(o.rotY, o.rotX, event.clientX - o.lastX, event.clientY - o.lastY)
    Object.assign(o, { lastX: event.clientX, lastY: event.clientY, ...next })
    if (prefersReducedMotion()) drawNow(false)
  }

  const stopDrag = () => {
    orbitRef.current.dragging = false
  }

  const onKeyDown = (event: KeyboardEvent<HTMLCanvasElement>) => {
    const o = orbitRef.current
    if (event.key === 'ArrowLeft') o.rotY += 0.14
    else if (event.key === 'ArrowRight') o.rotY -= 0.14
    else if (event.key === 'ArrowUp') o.rotX = Math.min(1.05, o.rotX + 0.12)
    else if (event.key === 'ArrowDown') o.rotX = Math.max(-1.05, o.rotX - 0.12)
    else if (event.key === 'Home') {
      focusSeAsia()
      event.preventDefault()
      return
    } else return
    Object.assign(o, { targetY: null, targetX: null, velY: 0 })
    if (prefersReducedMotion()) drawNow(false)
    event.preventDefault()
  }

  return {
    sectionRef,
    canvasRef,
    coordRef,
    focusSeAsia,
    disperse,
    onPointerDown,
    onPointerMove,
    stopDrag,
    onKeyDown,
  }
}
