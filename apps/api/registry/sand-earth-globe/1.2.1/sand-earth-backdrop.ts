/** Celestial backdrop aura, star dust, outer compass ticks, and graticule. */
import type { EarthPaletteTokens } from './sand-earth-palettes'

interface StarSpec {
  u: number
  v: number
  size: number
  alpha: number
}

const STAR_FIELD: readonly StarSpec[] = Array.from({ length: 56 }, (_, i) => {
  const s1 = Math.sin(i * 127.1 + 311.7) * 43758.5453
  const s2 = Math.sin(i * 269.5 + 183.3) * 43758.5453
  return {
    u: s1 - Math.floor(s1),
    v: s2 - Math.floor(s2),
    size: i % 9 === 0 ? 1.55 : i % 3 === 0 ? 1.1 : 0.75,
    alpha: 0.14 + (i % 7) * 0.065,
  }
})

export function drawBackdropAndRing(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  cx: number,
  cy: number,
  radius: number,
  dpr: number,
  pal: EarthPaletteTokens,
  isLight: boolean,
  showStars = true,
): void {
  const aura = ctx.createRadialGradient(cx, cy, radius * 0.85, cx, cy, radius * 1.48)
  aura.addColorStop(0, pal.glow)
  aura.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = aura
  ctx.fillRect(0, 0, w, h)

  if (!isLight && showStars) {
    const [sr, sg, sb] = pal.star
    for (const s of STAR_FIELD) {
      ctx.fillStyle = `rgba(${sr},${sg},${sb},${s.alpha.toFixed(2)})`
      ctx.fillRect(s.u * w, s.v * h, s.size * dpr, s.size * dpr)
    }
  }

  const ringR = radius + dpr * 10
  ctx.strokeStyle = pal.tick
  ctx.lineWidth = dpr * 0.75
  ctx.beginPath()
  ctx.arc(cx, cy, ringR, 0, Math.PI * 2)
  ctx.stroke()

  for (let deg = 0; deg < 360; deg += 5) {
    const major = deg % 90 === 0
    const mid = deg % 30 === 0
    if (!major && !mid && deg % 15 !== 0) continue
    const rad = (deg * Math.PI) / 180
    const span = (major ? 4.5 : mid ? 2.8 : 1.5) * dpr
    ctx.strokeStyle = major ? pal.tickMajor : pal.tick
    ctx.lineWidth = (major ? 1.3 : 0.85) * dpr
    ctx.beginPath()
    ctx.moveTo(cx + Math.cos(rad) * (ringR - span), cy + Math.sin(rad) * (ringR - span))
    ctx.lineTo(cx + Math.cos(rad) * (ringR + span), cy + Math.sin(rad) * (ringR + span))
    ctx.stroke()
  }
}

export function drawSphereAndGraticule(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  dpr: number,
  rotY: number,
  rotX: number,
  pal: EarthPaletteTokens,
): void {
  const body = ctx.createRadialGradient(
    cx - radius * 0.3,
    cy - radius * 0.32,
    radius * 0.08,
    cx,
    cy,
    radius,
  )
  body.addColorStop(0, pal.bodyTop)
  body.addColorStop(0.7, pal.bodyMid)
  body.addColorStop(1, pal.bodyEdge)
  ctx.beginPath()
  ctx.arc(cx, cy, radius, 0, Math.PI * 2)
  ctx.fillStyle = body
  ctx.fill()

  ctx.save()
  ctx.beginPath()
  ctx.arc(cx, cy, radius, 0, Math.PI * 2)
  ctx.clip()
  ctx.strokeStyle = pal.graticule
  ctx.lineWidth = dpr * 0.85
  ctx.beginPath()
  ctx.ellipse(cx, cy, radius, Math.max(1.5, Math.abs(Math.sin(rotX)) * radius), 0, 0, Math.PI * 2)
  ctx.stroke()
  for (const offset of [0, Math.PI * 0.5]) {
    const merRx = Math.max(1.5, Math.abs(Math.sin(rotY + offset)) * radius)
    ctx.beginPath()
    ctx.ellipse(cx, cy, merRx, radius, 0, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.restore()

  ctx.beginPath()
  ctx.arc(cx, cy, radius + dpr * 0.6, 0, Math.PI * 2)
  ctx.strokeStyle = pal.rim
  ctx.lineWidth = dpr * 1.25
  ctx.stroke()
}
