'use client'

import { type KeyboardEvent, type PointerEvent, useCallback, useEffect, useRef } from 'react'
import { createFrameLoop, prefersReducedMotion } from '@/lib/luva/frame-loop'
import { renderPixelMatrix } from './pixel-matrix-renderer'
import type { PixelRipplePalette, PixelWavePulse } from './ripple-grid-math'

interface UsePixelRippleCanvasArgs {
  cellSize: number
  waveSpeed: number
  palette: PixelRipplePalette
  isLight: boolean
  autoplayTick: number
}

export function usePixelRippleCanvas({
  cellSize,
  waveSpeed,
  palette,
  isLight,
  autoplayTick,
}: UsePixelRippleCanvasArgs) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const heatRef = useRef<Float32Array>(new Float32Array(0))
  const gridRef = useRef({ cols: 0, rows: 0 })
  const pulsesRef = useRef<PixelWavePulse[]>([])
  const seededRef = useRef(false)
  const loopRef = useRef<{ wake: () => void; sleep: () => void } | null>(null)
  const cfgRef = useRef({ cellSize, waveSpeed, palette, isLight })
  cfgRef.current = { cellSize, waveSpeed, palette, isLight }

  const drawFrame = useCallback((dt: number, step: boolean) => {
    const canvas = canvasRef.current
    if (!canvas) return false
    const result = renderPixelMatrix({
      canvas,
      cellSize: cfgRef.current.cellSize,
      waveSpeed: cfgRef.current.waveSpeed,
      palette: cfgRef.current.palette,
      isLight: cfgRef.current.isLight,
      dt,
      step,
      grid: gridRef.current,
      heat: heatRef.current,
      pulses: pulsesRef.current,
    })
    gridRef.current = result.grid
    heatRef.current = result.heat
    pulsesRef.current = result.pulses
    return result.active
  }, [])

  const seedInitialWaves = useCallback(() => {
    if (seededRef.current) return
    const { cols, rows } = gridRef.current
    if (cols < 4 || rows < 4) return
    seededRef.current = true
    if (prefersReducedMotion()) {
      pulsesRef.current = [{ col: Math.floor(cols * 0.44), row: Math.floor(rows * 0.5), age: 0.34 }]
      drawFrame(0, false)
      return
    }
    pulsesRef.current = [
      { col: Math.floor(cols * 0.44), row: Math.floor(rows * 0.52), age: 0.32 },
      { col: Math.floor(cols * 0.68), row: Math.floor(rows * 0.36), age: 0.1 },
    ]
    loopRef.current?.wake()
  }, [drawFrame])

  useEffect(() => {
    const loop = createFrameLoop((dt) => {
      if (!drawFrame(Math.min(dt, 0.05), true)) loop.sleep()
    })
    loopRef.current = loop
    drawFrame(0, false)
    seedInitialWaves()
    const el = canvasRef.current
    const ro =
      el && typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            drawFrame(0, false)
            seedInitialWaves()
          })
        : null
    if (el && ro) ro.observe(el)
    return () => {
      loop.sleep()
      ro?.disconnect()
    }
  }, [drawFrame, seedInitialWaves])

  // biome-ignore lint/correctness/useExhaustiveDependencies: repaint immediately on theme, palette, or grid sizing updates
  useEffect(() => {
    drawFrame(0, false)
  }, [palette, isLight, cellSize, waveSpeed, drawFrame])

  useEffect(() => {
    if (!autoplayTick || prefersReducedMotion()) return
    const { cols, rows } = gridRef.current
    if (cols <= 0 || rows <= 0) return
    const col = Math.floor(((autoplayTick * 7) % 10) * 0.08 * cols + cols * 0.1)
    const row = Math.floor(((autoplayTick * 5) % 8) * 0.09 * rows + rows * 0.15)
    pulsesRef.current.push({ col, row, age: 0 })
    loopRef.current?.wake()
  }, [autoplayTick])

  const emitWaveAt = (col: number, row: number) => {
    if (prefersReducedMotion()) {
      pulsesRef.current = [{ col, row, age: 0.22 }]
      drawFrame(0, false)
      return
    }
    pulsesRef.current.push({ col, row, age: 0 })
    loopRef.current?.wake()
  }

  const onPointer = (e: PointerEvent<HTMLCanvasElement>, pulse: boolean) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const pxCell = Math.max(12, Math.round(cfgRef.current.cellSize * dpr))
    const col = Math.floor(((e.clientX - rect.left) * dpr) / pxCell)
    const row = Math.floor(((e.clientY - rect.top) * dpr) / pxCell)
    const { cols, rows } = gridRef.current
    for (let dr = -1; dr <= 1; dr += 1) {
      for (let dc = -1; dc <= 1; dc += 1) {
        const nc = col + dc
        const nr = row + dr
        if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue
        const boost = dc === 0 && dr === 0 ? 1 : dc === 0 || dr === 0 ? 0.54 : 0.28
        const idx = nr * cols + nc
        heatRef.current[idx] = Math.max(heatRef.current[idx] ?? 0, boost)
      }
    }
    if (pulse) {
      emitWaveAt(col, row)
    } else if (prefersReducedMotion()) {
      drawFrame(0, false)
    } else {
      loopRef.current?.wake()
    }
  }

  const triggerCenterPulse = () => {
    const { cols, rows } = gridRef.current
    if (cols <= 0 || rows <= 0) return
    emitWaveAt(Math.floor(cols * 0.5), Math.floor(rows * 0.5))
  }

  const onCanvasKeyDown = (e: KeyboardEvent<HTMLCanvasElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      triggerCenterPulse()
    }
  }

  return { canvasRef, onPointer, triggerCenterPulse, onCanvasKeyDown }
}
