import { resolvePaletteTone } from './pixel-matrix-palettes'
import {
  type PixelRipplePalette,
  type PixelWavePulse,
  quantizePixelStep,
  sampleSquareWaveEnergy,
} from './ripple-grid-math'

export interface MatrixRenderOptions {
  canvas: HTMLCanvasElement
  cellSize: number
  waveSpeed: number
  palette: PixelRipplePalette
  isLight: boolean
  dt: number
  step: boolean
  grid: { cols: number; rows: number }
  heat: Float32Array
  pulses: PixelWavePulse[]
}

export interface MatrixRenderResult {
  active: boolean
  grid: { cols: number; rows: number }
  heat: Float32Array
  pulses: PixelWavePulse[]
}

/** Paints the quantized 8-bit phosphor pixel grid and reports whether animation must continue. */
export function renderPixelMatrix(opts: MatrixRenderOptions): MatrixRenderResult {
  const { canvas, cellSize, waveSpeed, palette, isLight, dt, step } = opts
  const rect = canvas.getBoundingClientRect()
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const w = Math.max(2, Math.round(rect.width * dpr))
  const h = Math.max(2, Math.round(rect.height * dpr))
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w
    canvas.height = h
  }

  const ctx = canvas.getContext('2d')
  if (!ctx) {
    return { active: false, grid: opts.grid, heat: opts.heat, pulses: opts.pulses }
  }

  const pxCell = Math.max(12, Math.round(cellSize * dpr))
  const cols = Math.max(1, Math.ceil(w / pxCell))
  const rows = Math.max(1, Math.ceil(h / pxCell))
  const resized = opts.grid.cols !== cols || opts.grid.rows !== rows
  const grid = resized ? { cols, rows } : opts.grid
  const heat = resized ? new Float32Array(cols * rows) : opts.heat

  let pulses = opts.pulses
  if (step && pulses.length > 0) {
    const next: PixelWavePulse[] = []
    for (const p of pulses) {
      const age = p.age + dt
      if (age < 1.6) next.push({ col: p.col, row: p.row, age })
    }
    pulses = next
  }

  const tone = resolvePaletteTone(palette, isLight)
  ctx.fillStyle = tone.bg
  ctx.fillRect(0, 0, w, h)

  const gap = Math.max(2, Math.round(3 * dpr))
  const halfGap = Math.floor(gap * 0.5)
  const cellSpan = Math.max(4, pxCell - gap)
  const pipInset = Math.max(2, Math.round(cellSpan * 0.28))
  const pipSpan = Math.max(2, cellSpan - pipInset * 2)
  const edgeH = Math.max(1, Math.round(dpr))
  const decay = Math.exp(-dt * 3.2)
  let active = pulses.length > 0

  for (let r = 0; r < rows; r += 1) {
    const y = r * pxCell + halfGap
    for (let c = 0; c < cols; c += 1) {
      const x = c * pxCell + halfGap
      const idx = r * cols + c
      let v = heat[idx] ?? 0
      if (step && v > 0) {
        v *= decay
        if (v < 0.015) v = 0
        heat[idx] = v
      }

      let waveE = 0
      for (const p of pulses) {
        const e = sampleSquareWaveEnergy(c, r, p, waveSpeed)
        if (e > waveE) waveE = e
      }

      const total = Math.min(1, Math.max(v, waveE))
      if (total > 0.02) active = true
      const q = quantizePixelStep(total)

      if (q === 0) {
        ctx.fillStyle = tone.idle
        ctx.fillRect(x, y, cellSpan, cellSpan)
        ctx.fillStyle = tone.idleEdge
        ctx.fillRect(x, y, cellSpan, edgeH)
        continue
      }

      if (q >= 1) {
        ctx.fillStyle = tone.halo
        ctx.fillRect(x - edgeH, y - edgeH, cellSpan + edgeH * 2, cellSpan + edgeH * 2)
      }

      const alpha = q >= 1 ? 0.96 : q >= 0.78 ? 0.78 : q >= 0.5 ? 0.52 : 0.26
      ctx.fillStyle = `rgba(${tone.rgb}, ${alpha.toFixed(2)})`
      ctx.fillRect(x, y, cellSpan, cellSpan)

      if (q >= 0.5) {
        const sheen = q >= 1 ? 0.36 : q >= 0.78 ? 0.22 : 0.12
        ctx.fillStyle = `rgba(${tone.coreRgb}, ${sheen.toFixed(2)})`
        ctx.fillRect(x, y, cellSpan, edgeH)
      }

      if (q >= 0.78) {
        const pipAlpha = q >= 1 ? 0.55 : 0.26
        ctx.fillStyle = `rgba(${tone.coreRgb}, ${pipAlpha.toFixed(2)})`
        ctx.fillRect(x + pipInset, y + pipInset, pipSpan, pipSpan)
      }
    }
  }

  return { active, grid, heat, pulses }
}
