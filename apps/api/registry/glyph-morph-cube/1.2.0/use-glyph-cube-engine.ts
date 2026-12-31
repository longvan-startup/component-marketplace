'use client'

import { type PointerEvent, type RefObject, useCallback, useEffect, useRef } from 'react'
import { createFrameLoop, prefersReducedMotion } from '@/lib/luva/frame-loop'
import { drawGlyphCubeFrame } from './glyph-cube-draw'
import {
  buildIsometricCubeDots,
  buildMountainRidgeDots,
  type CubeLatticeDot,
  type GlyphMorphShape,
  type GlyphSetMode,
} from './glyph-cube-geometry'

const AUTOPLAY_MODES: readonly GlyphSetMode[] = ['symbols', 'numbers', 'binary']

interface EngineConfig {
  morphRadius: number
  density: number
  shape: GlyphMorphShape
  mode: GlyphSetMode
  theme: 'dark' | 'light'
  autoplayTick: number
  onModeChange: (next: GlyphSetMode) => void
}

export interface GlyphCubeEngine {
  canvasRef: RefObject<HTMLCanvasElement | null>
  onMove: (event: PointerEvent<HTMLCanvasElement>) => void
  onLeave: () => void
  triggerPulse: () => void
}

export function useGlyphCubeEngine(cfg: EngineConfig): GlyphCubeEngine {
  const { morphRadius, density, shape, mode, theme, autoplayTick, onModeChange } = cfg
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const dotsRef = useRef<CubeLatticeDot[]>([])
  const pointerRef = useRef({ x: -999, y: -999, active: false })
  const pulseRef = useRef(-1)
  const pulseTimerRef = useRef<number | null>(null)
  const clockRef = useRef(0)
  const wasAutoplayingRef = useRef(false)
  const cfgRef = useRef({ morphRadius, mode, theme, shape, density })
  cfgRef.current = { morphRadius, mode, theme, shape, density }
  const loopRef = useRef<{ wake: () => void; sleep: () => void } | null>(null)

  const renderFrame = useCallback((step: boolean, dt = 0.016) => {
    const canvas = canvasRef.current
    if (!canvas) return false
    const reduced = prefersReducedMotion()
    if (step) {
      clockRef.current += dt
      if (pulseRef.current >= 0 && !reduced) {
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
      density: cfgRef.current.density,
      reducedMotion: reduced,
    })
  }, [])

  useEffect(() => {
    dotsRef.current =
      shape === 'mountain' ? buildMountainRidgeDots(density) : buildIsometricCubeDots(density)
    renderFrame(false)
  }, [density, renderFrame, shape])

  // biome-ignore lint/correctness/useExhaustiveDependencies: repaint immediately on prop shifts at rest
  useEffect(() => {
    renderFrame(false)
  }, [theme, mode, morphRadius, renderFrame])

  useEffect(() => {
    if (!autoplayTick) {
      if (wasAutoplayingRef.current) {
        wasAutoplayingRef.current = false
        pointerRef.current.active = false
        if (prefersReducedMotion()) renderFrame(true, 0.05)
        else loopRef.current?.wake()
      }
      return
    }
    wasAutoplayingRef.current = true
    if (autoplayTick % 26 === 0) {
      onModeChange(
        AUTOPLAY_MODES[Math.floor(autoplayTick / 26) % AUTOPLAY_MODES.length] ?? 'symbols',
      )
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
  }, [autoplayTick, onModeChange, renderFrame])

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
      if (pulseTimerRef.current !== null) window.clearTimeout(pulseTimerRef.current)
    }
  }, [renderFrame])

  const onMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    pointerRef.current = { x: event.clientX - rect.left, y: event.clientY - rect.top, active: true }
    if (prefersReducedMotion()) renderFrame(true, 0.05)
    else loopRef.current?.wake()
  }

  const onLeave = () => {
    pointerRef.current.active = false
    if (prefersReducedMotion()) renderFrame(true, 0.05)
    else loopRef.current?.wake()
  }

  const triggerPulse = () => {
    if (prefersReducedMotion()) {
      if (pulseTimerRef.current !== null) window.clearTimeout(pulseTimerRef.current)
      pulseRef.current = 0.5
      renderFrame(true, 0.05)
      pulseTimerRef.current = window.setTimeout(() => {
        pulseRef.current = -1
        pulseTimerRef.current = null
        renderFrame(true, 0.05)
      }, 420)
      return
    }
    pulseRef.current = 0
    loopRef.current?.wake()
  }

  return { canvasRef, onMove, onLeave, triggerPulse }
}
