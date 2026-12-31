/** Retina 2D particle projection renderer for the 3D Sand Earth Globe. */
import type { SandEarthGrain } from './earth-landmass'
import { drawBackdropAndRing, drawSphereAndGraticule } from './sand-earth-backdrop'
import {
  type EarthPalette,
  type EarthPaletteTokens,
  getEarthPaletteTokens,
} from './sand-earth-palettes'

export type { EarthPalette } from './sand-earth-palettes'

interface BeaconLabel {
  text: string
  x: number
  y: number
  z2: number
}

function drawBeaconLabels(
  ctx: CanvasRenderingContext2D,
  items: readonly BeaconLabel[],
  dpr: number,
  isLight: boolean,
): void {
  ctx.save()
  ctx.font = `500 ${Math.round(11 * dpr)}px ui-sans-serif, system-ui, sans-serif`
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.lineJoin = 'round'
  ctx.lineWidth = 3 * dpr
  ctx.strokeStyle = isLight ? 'rgba(244, 241, 234, 0.9)' : 'rgba(10, 13, 18, 0.85)'
  ctx.fillStyle = isLight ? '#141b26' : '#f4f4f5'
  for (const item of items) {
    ctx.globalAlpha = Math.max(0, Math.min(1, (item.z2 - 0.08) / 0.3))
    ctx.strokeText(item.text, item.x, item.y)
    ctx.fillText(item.text, item.x, item.y)
  }
  ctx.restore()
}

function drawGrain(
  ctx: CanvasRenderingContext2D,
  g: SandEarthGrain,
  sx: number,
  sy: number,
  z2: number,
  persp: number,
  scaleFactor: number,
  pal: EarthPaletteTokens,
  beaconLabels: BeaconLabel[],
): void {
  const front = Math.max(0, Math.min(1, (z2 + 0.6) / 1.55))
  if (g.beacon && z2 > 0.08) {
    const r = 2.15 * scaleFactor * persp
    ctx.fillStyle = pal.beaconHalo
    ctx.beginPath()
    ctx.arc(sx, sy, r * 2.15, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = pal.beacon
    ctx.beginPath()
    ctx.arc(sx, sy, r, 0, Math.PI * 2)
    ctx.fill()
    if (g.label) beaconLabels.push({ text: g.label, x: sx + r * 2.8, y: sy, z2 })
    return
  }

  const rgb = g.land ? (g.tone > 0.42 && Math.abs(g.lat) < 58 ? pal.landHi : pal.landLo) : pal.ocean
  const alpha = g.land ? 0.14 + front * 0.86 : 0.07 + front * 0.24
  const sz = (g.land ? 1.4 + front * 0.82 : 0.92) * scaleFactor * persp
  ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha.toFixed(2)})`
  ctx.fillRect(sx - sz * 0.5, sy - sz * 0.5, sz, sz)
}

function stepGrainPhysics(g: SandEarthGrain): boolean {
  const dx = g.ox - g.x
  const dy = g.oy - g.y
  const dz = g.oz - g.z
  if (
    Math.abs(dx) + Math.abs(dy) + Math.abs(dz) > 0.0008 ||
    Math.abs(g.vx) + Math.abs(g.vy) + Math.abs(g.vz) > 0.0008
  ) {
    g.vx = (g.vx + dx * 0.068) * 0.86
    g.vy = (g.vy + dy * 0.068) * 0.86
    g.vz = (g.vz + dz * 0.068) * 0.86
    g.x += g.vx
    g.y += g.vy
    g.z += g.vz
    return true
  }
  g.x = g.ox
  g.y = g.oy
  g.z = g.oz
  return false
}

export function drawSandEarthFrame(
  canvas: HTMLCanvasElement,
  grains: SandEarthGrain[],
  opts: {
    rotY: number
    rotX: number
    palette: EarthPalette
    grainSize: number
    stepPhysics: boolean
    theme?: 'dark' | 'light'
    bare?: boolean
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

  const cx = w * 0.5
  const cy = h * 0.5
  const radius = Math.min(w, h) * 0.39
  const isLight = opts.theme === 'light'
  const pal = getEarthPaletteTokens(opts.palette, isLight ? 'light' : 'dark')

  ctx.clearRect(0, 0, w, h)
  drawBackdropAndRing(ctx, w, h, cx, cy, radius, dpr, pal, isLight, !opts.bare)
  drawSphereAndGraticule(ctx, cx, cy, radius, dpr, opts.rotY, opts.rotX, pal)

  const cosY = Math.cos(opts.rotY)
  const sinY = Math.sin(opts.rotY)
  const cosX = Math.cos(opts.rotX)
  const sinX = Math.sin(opts.rotX)
  const scaleFactor = (opts.grainSize / 18) * dpr
  const beaconLabels: BeaconLabel[] = []
  let moving = false

  for (let pass = 0; pass < 2; pass += 1) {
    for (let i = 0; i < grains.length; i += 1) {
      const g = grains[i]
      if (!g) continue
      if (pass === 0 && opts.stepPhysics && stepGrainPhysics(g)) moving = true
      const x1 = g.x * cosY - g.z * sinY
      const z1 = g.x * sinY + g.z * cosY
      const y2 = g.y * cosX - z1 * sinX
      const z2 = g.y * sinX + z1 * cosX
      if ((pass === 0 && z2 > 0) || (pass === 1 && z2 <= 0)) continue
      if (z2 < -0.25 && !g.land) continue
      const persp = 2.85 / (2.85 - z2)
      drawGrain(
        ctx,
        g,
        cx + x1 * radius * persp,
        cy + y2 * radius * persp,
        z2,
        persp,
        scaleFactor,
        pal,
        beaconLabels,
      )
    }
  }
  if (beaconLabels.length > 0) drawBeaconLabels(ctx, beaconLabels, dpr, isLight)
  return moving
}

/** Launches sand grains radially outward in 3D with a slight swirl impulse. */
export function scatterEarthGrains(grains: SandEarthGrain[]): void {
  for (let i = 0; i < grains.length; i += 1) {
    const g = grains[i]
    if (!g) continue
    const burst = 0.18 + ((i * 29) % 100) * 0.0032
    g.vx += g.ox * burst - g.oz * 0.06
    g.vy += g.oy * burst + ((i % 7) - 3) * 0.018
    g.vz += g.oz * burst + g.ox * 0.06
  }
}

/** Formats the sub-camera center coordinate `(lat, lon)` for quiet readout display. */
export function formatGlobeCoords(rotY: number, rotX: number): string {
  const latDeg = (-rotX * 180) / Math.PI
  const rawLon = (Math.atan2(Math.sin(rotY), Math.cos(rotY)) * 180) / Math.PI
  const latDir = latDeg >= 0 ? 'N' : 'S'
  const lonDir = rawLon >= 0 ? 'E' : 'W'
  return `${Math.abs(latDeg).toFixed(1)}°${latDir}  ${Math.abs(rawLon).toFixed(1)}°${lonDir}`
}
