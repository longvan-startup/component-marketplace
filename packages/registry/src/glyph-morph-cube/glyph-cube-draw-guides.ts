/** Isometric wireframe guides, vertex ticks, and cursor reticle palettes. */
import type { GlyphFace } from './glyph-cube-geometry'

export interface FacePalette {
  dot: Record<GlyphFace, string>
  glyph: Record<GlyphFace, string>
  accent: string
  reticle: string
  wire: string
  vertex: string
}

export const LIGHT_PALETTE: FacePalette = {
  dot: { top: '#141413', left: '#3d3a35', right: '#57534e' },
  glyph: { top: '#141413', left: '#2e2c28', right: '#47433e' },
  accent: '#d9381e',
  reticle: 'rgba(217, 56, 30, 0.36)',
  wire: 'rgba(20, 20, 19, 0.14)',
  vertex: 'rgba(20, 20, 19, 0.34)',
}

export const DARK_PALETTE: FacePalette = {
  dot: { top: '#f5f3ec', left: '#b8b2a6', right: '#8c867c' },
  glyph: { top: '#faf9f5', left: '#e2ddd2', right: '#c2bcb0' },
  accent: '#ef4e34',
  reticle: 'rgba(239, 78, 52, 0.44)',
  wire: 'rgba(245, 243, 236, 0.16)',
  vertex: 'rgba(245, 243, 236, 0.38)',
}

export function drawCubeWireframe(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  dx: number,
  span: number,
  dpr: number,
  pal: FacePalette,
): void {
  const vertices: readonly [number, number][] = [
    [cx, cy - span],
    [cx + dx, cy - span * 0.5],
    [cx + dx, cy + span * 0.5],
    [cx, cy + span],
    [cx - dx, cy + span * 0.5],
    [cx - dx, cy - span * 0.5],
  ]

  ctx.strokeStyle = pal.wire
  ctx.lineWidth = Math.max(1, dpr * 0.85)
  ctx.beginPath()
  ctx.moveTo(cx, cy - span)
  for (const [vx, vy] of vertices) {
    ctx.lineTo(vx, vy)
  }
  ctx.closePath()
  ctx.moveTo(cx, cy)
  ctx.lineTo(cx, cy + span)
  ctx.moveTo(cx, cy)
  ctx.lineTo(cx + dx, cy - span * 0.5)
  ctx.moveTo(cx, cy)
  ctx.lineTo(cx - dx, cy - span * 0.5)
  ctx.stroke()

  const tick = 3.2 * dpr
  ctx.strokeStyle = pal.vertex
  ctx.lineWidth = Math.max(1, dpr * 0.9)
  ctx.beginPath()
  for (const [vx, vy] of vertices) {
    ctx.moveTo(vx - tick, vy)
    ctx.lineTo(vx + tick, vy)
    ctx.moveTo(vx, vy - tick)
    ctx.lineTo(vx, vy + tick)
  }
  ctx.stroke()
}

export function drawMorphReticle(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  rad: number,
  dpr: number,
  pal: FacePalette,
): void {
  ctx.save()
  ctx.strokeStyle = pal.reticle
  ctx.lineWidth = Math.max(1, dpr * 0.9)
  ctx.setLineDash([3 * dpr, 4 * dpr])
  ctx.beginPath()
  ctx.arc(px, py, rad, 0, Math.PI * 2)
  ctx.stroke()
  ctx.setLineDash([])
  ctx.strokeStyle = pal.accent
  const cross = 4.5 * dpr
  ctx.beginPath()
  ctx.moveTo(px - cross, py)
  ctx.lineTo(px + cross, py)
  ctx.moveTo(px, py - cross)
  ctx.lineTo(px, py + cross)
  ctx.stroke()
  ctx.restore()
}
