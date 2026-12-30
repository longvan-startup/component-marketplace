'use client'

/**
 * Pixel Ripple Grid — Full-bleed interactive 8-bit square-wave pixel surface.
 * Pointer trails and clicks radiate Manhattan-distance square pulses quantized
 * to crisp retro brightness levels, sleeping at 0% CPU when idle.
 */
import { type PointerEvent, useCallback, useEffect, useRef, useState } from 'react'
import { createFrameLoop, prefersReducedMotion } from '@/lib/luva/frame-loop'
import {
  type PixelRipplePalette,
  type PixelWavePulse,
  quantizePixelStep,
  sampleSquareWaveEnergy,
} from './ripple-grid-math'

export type { PixelRipplePalette } from './ripple-grid-math'

export interface PixelRippleGridLabels {
  stageLabel: string
  paletteCyber: string
  paletteEmerald: string
  paletteSunset: string
  paletteMono: string
  pulseBtn: string
  hint: string
}

const DEFAULT_LABELS: PixelRippleGridLabels = {
  stageLabel: 'Interactive 8-bit pixel ripple grid canvas',
  paletteCyber: 'Cyber Cyan',
  paletteEmerald: 'GameBoy',
  paletteSunset: 'Sunset 8-bit',
  paletteMono: 'Mono CRT',
  pulseBtn: 'Send wave',
  hint: 'Move or click anywhere to send square 8-bit pixel waves across the grid',
}

const PALETTES: Record<PixelRipplePalette, { bgDark: string; bgLight: string; rgb: string }> = {
  cyber: { bgDark: '#060a14', bgLight: '#eef6fc', rgb: '56, 189, 248' },
  emerald: { bgDark: '#06110b', bgLight: '#ebf7ef', rgb: '34, 197, 94' },
  sunset: { bgDark: '#12080a', bgLight: '#fff3ec', rgb: '249, 115, 22' },
  mono: { bgDark: '#0a0a0d', bgLight: '#f3f4f6', rgb: '148, 163, 184' },
}

export function PixelRippleGrid({
  cellSize = 20,
  waveSpeed = 16,
  defaultPalette = 'cyber',
  autoplayTick = 0,
  theme = 'dark',
  bare = false,
  labels,
}: {
  cellSize?: number
  waveSpeed?: number
  defaultPalette?: PixelRipplePalette
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  labels?: Partial<PixelRippleGridLabels>
}) {
  const m: PixelRippleGridLabels = { ...DEFAULT_LABELS, ...labels }
  const isLight = theme === 'light'
  const [palette, setPalette] = useState<PixelRipplePalette>(defaultPalette)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const heatRef = useRef<Float32Array>(new Float32Array(0))
  const gridRef = useRef({ cols: 0, rows: 0 })
  const pulsesRef = useRef<PixelWavePulse[]>([])
  const loopRef = useRef<{ wake: () => void; sleep: () => void } | null>(null)
  const cfgRef = useRef({ cellSize, waveSpeed, palette, isLight })
  cfgRef.current = { cellSize, waveSpeed, palette, isLight }

  const drawFrame = useCallback((dt: number, step: boolean) => {
    const canvas = canvasRef.current
    if (!canvas) return false
    const rect = canvas.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = Math.max(2, Math.round(rect.width * dpr))
    const h = Math.max(2, Math.round(rect.height * dpr))
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    const ctx = canvas.getContext('2d')
    if (!ctx) return false

    const pxCell = Math.max(12, Math.round(cfgRef.current.cellSize * dpr))
    const cols = Math.max(1, Math.ceil(w / pxCell))
    const rows = Math.max(1, Math.ceil(h / pxCell))
    if (gridRef.current.cols !== cols || gridRef.current.rows !== rows) {
      gridRef.current = { cols, rows }
      heatRef.current = new Float32Array(cols * rows)
    }

    const pal = PALETTES[cfgRef.current.palette] ?? PALETTES.cyber
    ctx.fillStyle = cfgRef.current.isLight ? pal.bgLight : pal.bgDark
    ctx.fillRect(0, 0, w, h)

    const pulses = pulsesRef.current
    if (step) {
      for (const p of pulses) p.age += dt
      pulsesRef.current = pulses.filter((p) => p.age < 1.6)
    }

    const heat = heatRef.current
    const decay = Math.exp(-dt * 3.4)
    const gap = Math.max(2, Math.round(2 * dpr))
    let active = pulsesRef.current.length > 0

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const idx = r * cols + c
        let v = heat[idx] ?? 0
        if (step && v > 0) {
          v *= decay
          if (v < 0.015) v = 0
          heat[idx] = v
        }
        let waveE = 0
        for (const p of pulsesRef.current) {
          const e = sampleSquareWaveEnergy(c, r, p, cfgRef.current.waveSpeed)
          if (e > waveE) waveE = e
        }
        const total = Math.min(1, Math.max(v, waveE))
        if (total > 0.02) active = true
        const q = quantizePixelStep(total)
        const baseAlpha = cfgRef.current.isLight ? 0.07 : 0.08
        const alpha = q > 0 ? Math.min(0.95, baseAlpha + q * 0.78) : baseAlpha
        ctx.fillStyle = `rgba(${pal.rgb}, ${alpha.toFixed(2)})`
        ctx.fillRect(c * pxCell + gap * 0.5, r * pxCell + gap * 0.5, pxCell - gap, pxCell - gap)
      }
    }
    return active
  }, [])

  useEffect(() => {
    const loop = createFrameLoop((dt) => {
      if (!drawFrame(Math.min(dt, 0.05), true)) loop.sleep()
    })
    loopRef.current = loop
    drawFrame(0, false)
    // Emit one subtle initial welcome pulse so first paint shows crisp pixel geometry
    const { cols, rows } = gridRef.current
    if (cols > 0 && rows > 0 && !prefersReducedMotion()) {
      pulsesRef.current.push({
        col: Math.floor(cols * 0.5),
        row: Math.floor(rows * 0.5),
        age: 0.25,
      })
      loop.wake()
    }
    const el = canvasRef.current
    const ro =
      el && typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => drawFrame(0, false))
        : null
    if (el && ro) ro.observe(el)
    return () => {
      loop.sleep()
      ro?.disconnect()
    }
  }, [drawFrame])

  // biome-ignore lint/correctness/useExhaustiveDependencies: repaint immediately on theme/palette change
  useEffect(() => {
    drawFrame(0, false)
  }, [palette, theme, drawFrame])

  useEffect(() => {
    if (!autoplayTick) return
    const { cols, rows } = gridRef.current
    if (cols <= 0 || rows <= 0) return
    const col = Math.floor(((autoplayTick * 7) % 10) * 0.08 * cols + cols * 0.1)
    const row = Math.floor(((autoplayTick * 5) % 8) * 0.09 * rows + rows * 0.15)
    pulsesRef.current.push({ col, row, age: 0 })
    loopRef.current?.wake()
  }, [autoplayTick])

  const stampCell = (e: PointerEvent<HTMLCanvasElement>, pulse: boolean) => {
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
        const boost = dc === 0 && dr === 0 ? 1 : 0.45
        const idx = nr * cols + nc
        heatRef.current[idx] = Math.max(heatRef.current[idx] ?? 0, boost)
      }
    }
    if (pulse) pulsesRef.current.push({ col, row, age: 0 })
    loopRef.current?.wake()
  }

  if (bare) {
    return (
      <section
        aria-label={m.stageLabel}
        className="relative h-full min-h-[360px] w-full select-none"
      >
        <canvas
          ref={canvasRef}
          aria-label={m.stageLabel}
          onPointerMove={(e) => stampCell(e, false)}
          onPointerDown={(e) => stampCell(e, true)}
          className="block h-full w-full cursor-crosshair touch-none"
        />
      </section>
    )
  }

  const chip = (active: boolean) =>
    `cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
      active
        ? isLight
          ? 'border-zinc-950 bg-zinc-950 text-white'
          : 'border-white bg-white text-zinc-950'
        : isLight
          ? 'border-black/12 bg-black/[0.04] text-[#52525b] hover:text-[#18181b]'
          : 'border-white/14 bg-white/[0.04] text-[#a1a1aa] hover:text-white'
    }`

  return (
    <section
      aria-label={m.stageLabel}
      className={`mx-auto flex w-full max-w-[660px] select-none flex-col gap-4 rounded-[22px] border p-4 transition-colors duration-200 sm:p-5 ${
        isLight
          ? 'border-black/10 bg-white text-[#18181b] shadow-[0_20px_48px_rgba(24,24,27,0.1)]'
          : 'border-white/10 bg-[#111218] text-[#f4f4f6] shadow-[0_20px_48px_rgba(0,0,0,0.48)]'
      }`}
    >
      <div className="relative h-[260px] w-full overflow-hidden rounded-2xl border border-black/10 sm:h-[300px] dark:border-white/10">
        <canvas
          ref={canvasRef}
          aria-label={m.stageLabel}
          onPointerMove={(e) => stampCell(e, false)}
          onPointerDown={(e) => stampCell(e, true)}
          className="block h-full w-full cursor-crosshair touch-none"
        />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {(['cyber', 'emerald', 'sunset', 'mono'] as const).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPalette(p)}
            className={chip(palette === p)}
          >
            {p === 'cyber'
              ? m.paletteCyber
              : p === 'emerald'
                ? m.paletteEmerald
                : p === 'sunset'
                  ? m.paletteSunset
                  : m.paletteMono}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            const { cols, rows } = gridRef.current
            pulsesRef.current.push({
              col: Math.floor(cols * 0.5),
              row: Math.floor(rows * 0.5),
              age: 0,
            })
            loopRef.current?.wake()
          }}
          className={chip(false)}
        >
          {m.pulseBtn}
        </button>
      </div>

      <p
        className={`text-center font-mono text-[10.5px] ${isLight ? 'text-[#71717a]' : 'text-[#7f8494]'}`}
      >
        {m.hint}
      </p>
    </section>
  )
}
