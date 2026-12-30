/** Canvas 2D renderer for the stationary Swiss isometric GlyphMorphCube. */
import {
  DARK_PALETTE,
  drawCubeWireframe,
  drawMorphReticle,
  LIGHT_PALETTE,
} from './glyph-cube-draw-guides'
import {
  type CubeLatticeDot,
  type GlyphMorphShape,
  type GlyphSetMode,
  pickCubeGlyph,
} from './glyph-cube-geometry'

const MONO_STACK = 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'

export function drawGlyphCubeFrame(
  canvas: HTMLCanvasElement,
  dots: CubeLatticeDot[],
  opts: {
    step: boolean
    dt: number
    morphRadius: number
    mode: GlyphSetMode
    pointer: { x: number; y: number; active: boolean }
    pulse: number
    clock: number
    theme?: 'dark' | 'light'
    shape?: GlyphMorphShape
    density?: number
    reducedMotion?: boolean
  },
): boolean {
  const rect = canvas.getBoundingClientRect()
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const w = Math.max(1, Math.round(rect.width * dpr))
  const h = Math.max(1, Math.round(rect.height * dpr))
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w
    canvas.height = h
  }
  const ctx = canvas.getContext('2d')
  if (!ctx) return false

  const isMountain = opts.shape === 'mountain'
  const pal = opts.theme === 'dark' ? DARK_PALETTE : LIGHT_PALETTE
  const densityScale = opts.density ? Math.max(0.74, Math.min(1.22, 11 / opts.density)) : 1

  ctx.clearRect(0, 0, w, h)
  const cx = w * 0.5
  const cy = h * 0.5
  const span = Math.min(w, h) * 0.42
  const rad = opts.morphRadius * dpr
  const dx = span * 0.866

  if (isMountain) {
    const baseY = h * 0.96
    ctx.strokeStyle = pal.wire
    ctx.lineWidth = Math.max(1, dpr)
    ctx.beginPath()
    ctx.moveTo(w * 0.02, baseY)
    ctx.lineTo(w * 0.98, baseY)
    ctx.stroke()
  } else {
    drawCubeWireframe(ctx, cx, cy, dx, span, dpr, pal)
  }

  const tick = Math.floor(opts.clock * 5)
  let activeCount = opts.pulse >= 0 ? 1 : 0
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  for (const dot of dots) {
    const px = isMountain ? w * (0.02 + (dot.nx + 1) * 0.48) : cx + dot.nx * dx
    const py = isMountain ? h * (0.08 + (dot.ny + 1) * 0.44) : cy + dot.ny * span
    let target = 0
    if (opts.pointer.active) {
      const d = Math.hypot(px - opts.pointer.x * dpr, py - opts.pointer.y * dpr)
      if (d < rad) target = Math.max(target, 1 - d / rad)
    }
    if (opts.pulse >= 0) {
      const waveDist = Math.abs(dot.diag - opts.pulse)
      if (waveDist < 0.22) target = Math.max(target, 1 - waveDist / 0.22)
    }
    if (opts.step) {
      if (opts.reducedMotion) {
        dot.energy = target
      } else {
        dot.energy += (target - dot.energy) * (target > dot.energy ? 0.32 : 0.12)
        if (dot.energy < 0.006 && target === 0) dot.energy = 0
      }
      if (dot.energy > 0) activeCount += 1
    }
    if (dot.energy > 0.15) {
      const scale = (0.82 + dot.energy * 0.42) * densityScale
      const fontSize = Math.round(13.5 * dpr * scale)
      ctx.font = `700 ${fontSize}px ${MONO_STACK}`
      ctx.fillStyle = dot.energy > 0.46 ? pal.accent : pal.glyph[dot.face]
      ctx.globalAlpha = 0.78 + dot.energy * 0.22
      ctx.fillText(pickCubeGlyph(opts.mode, dot.seed, tick), px, py)
      ctx.globalAlpha = 1
    } else {
      const r = (dot.face === 'top' ? 2.45 : dot.face === 'left' ? 2.05 : 1.75) * densityScale
      ctx.fillStyle = pal.dot[dot.face]
      ctx.beginPath()
      ctx.arc(px, py, r * dpr, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  if (opts.pointer.active) {
    drawMorphReticle(ctx, opts.pointer.x * dpr, opts.pointer.y * dpr, rad, dpr, pal)
  }
  return activeCount > 0 || opts.pointer.active
}
