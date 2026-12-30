/** Canvas 2D Retina renderer for the stationary isometric GlyphMorphCube. */
import {
  type CubeLatticeDot,
  type GlyphFace,
  type GlyphMorphShape,
  type GlyphSetMode,
  pickCubeGlyph,
} from './glyph-cube-geometry'

const FACE_DOT_COLOR: Record<GlyphFace, string> = {
  top: '#e7e8f0',
  left: '#989cb0',
  right: '#656a82',
}

const FACE_GLYPH_COLOR: Record<GlyphFace, string> = {
  top: '#ffffff',
  left: '#c4b5fd',
  right: '#93c5fd',
}

const LIGHT_DOT_COLOR: Record<GlyphFace, string> = {
  top: '#18181b',
  left: '#52525b',
  right: '#8b8f9c',
}

const LIGHT_GLYPH_COLOR: Record<GlyphFace, string> = {
  top: '#09090b',
  left: '#6d28d9',
  right: '#1d4ed8',
}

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

  const isLight = opts.theme === 'light'
  const isMountain = opts.shape === 'mountain'
  const dotColors = isLight ? LIGHT_DOT_COLOR : FACE_DOT_COLOR
  const glyphColors = isLight ? LIGHT_GLYPH_COLOR : FACE_GLYPH_COLOR

  ctx.clearRect(0, 0, w, h)
  const cx = w * 0.5
  const cy = h * 0.5
  const span = Math.min(w, h) * 0.41
  const rad = opts.morphRadius * dpr
  const dx = span * 0.866

  if (!isMountain) {
    ctx.strokeStyle = isLight ? 'rgba(24,24,27,0.1)' : 'rgba(255,255,255,0.07)'
    ctx.lineWidth = dpr
    ctx.beginPath()
    ctx.moveTo(cx, cy - span)
    ctx.lineTo(cx + dx, cy - span * 0.5)
    ctx.lineTo(cx + dx, cy + span * 0.5)
    ctx.lineTo(cx, cy + span)
    ctx.lineTo(cx - dx, cy + span * 0.5)
    ctx.lineTo(cx - dx, cy - span * 0.5)
    ctx.closePath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(cx, cy + span)
    ctx.moveTo(cx, cy)
    ctx.lineTo(cx + dx, cy - span * 0.5)
    ctx.moveTo(cx, cy)
    ctx.lineTo(cx - dx, cy - span * 0.5)
    ctx.stroke()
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
      dot.energy += (target - dot.energy) * (target > dot.energy ? 0.3 : 0.11)
      if (dot.energy < 0.006 && target === 0) dot.energy = 0
      if (dot.energy > 0) activeCount += 1
    }
    if (dot.energy > 0.14) {
      const scale = 0.78 + dot.energy * 0.48
      ctx.font = `700 ${Math.round(13.5 * dpr * scale)}px ui-monospace, monospace`
      ctx.fillStyle = glyphColors[dot.face]
      ctx.globalAlpha = 0.48 + dot.energy * 0.52
      ctx.fillText(pickCubeGlyph(opts.mode, dot.seed, tick), px, py)
      ctx.globalAlpha = 1
    } else {
      ctx.fillStyle = dotColors[dot.face]
      ctx.beginPath()
      ctx.arc(px, py, (dot.face === 'top' ? 2.4 : 2.1) * dpr, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  return activeCount > 0 || opts.pointer.active
}
