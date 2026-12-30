/** Retina 2D projection renderer for the 3D Sand Earth Globe. */
import type { SandEarthGrain } from './earth-landmass'

export type EarthPalette = 'gold' | 'violet' | 'earth'

const PALETTES: Record<
  EarthPalette,
  {
    rim: string
    ocean: [number, number, number]
    landHi: [number, number, number]
    landLo: [number, number, number]
    beacon: string
  }
> = {
  gold: {
    rim: 'rgba(245,204,128,0.26)',
    ocean: [76, 86, 118],
    landHi: [252, 221, 148],
    landLo: [204, 152, 72],
    beacon: '#ffffff',
  },
  violet: {
    rim: 'rgba(167,139,250,0.30)',
    ocean: [70, 74, 114],
    landHi: [224, 204, 255],
    landLo: [139, 92, 246],
    beacon: '#fde68a',
  },
  earth: {
    rim: 'rgba(96,165,250,0.28)',
    ocean: [36, 92, 154],
    landHi: [110, 212, 148],
    landLo: [198, 166, 110],
    beacon: '#fbbf24',
  },
}

const LIGHT_PALETTES: Record<
  EarthPalette,
  {
    rim: string
    ocean: [number, number, number]
    landHi: [number, number, number]
    landLo: [number, number, number]
    beacon: string
  }
> = {
  gold: {
    rim: 'rgba(180,126,38,0.34)',
    ocean: [176, 180, 194],
    landHi: [146, 94, 22],
    landLo: [192, 134, 48],
    beacon: '#7c2d12',
  },
  violet: {
    rim: 'rgba(124,58,237,0.32)',
    ocean: [182, 180, 204],
    landHi: [91, 33, 182],
    landLo: [139, 92, 246],
    beacon: '#4c1d95',
  },
  earth: {
    rim: 'rgba(37,99,235,0.28)',
    ocean: [148, 178, 212],
    landHi: [15, 118, 84],
    landLo: [154, 118, 62],
    beacon: '#b45309',
  },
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
  const radius = Math.min(w, h) * 0.4
  const isLight = opts.theme === 'light'
  const pal = isLight ? LIGHT_PALETTES[opts.palette] : PALETTES[opts.palette]

  ctx.clearRect(0, 0, w, h)

  // Deep matte globe body + crisp atmospheric rim
  const body = ctx.createRadialGradient(
    cx - radius * 0.28,
    cy - radius * 0.28,
    radius * 0.1,
    cx,
    cy,
    radius,
  )
  if (isLight) {
    body.addColorStop(0, '#ffffff')
    body.addColorStop(0.72, '#eeece4')
    body.addColorStop(1, '#ddd9ce')
  } else {
    body.addColorStop(0, '#161b28')
    body.addColorStop(0.72, '#0c0f17')
    body.addColorStop(1, '#07090f')
  }
  ctx.beginPath()
  ctx.arc(cx, cy, radius, 0, Math.PI * 2)
  ctx.fillStyle = body
  ctx.fill()

  ctx.beginPath()
  ctx.arc(cx, cy, radius + dpr * 0.8, 0, Math.PI * 2)
  ctx.strokeStyle = pal.rim
  ctx.lineWidth = dpr * 1.4
  ctx.stroke()

  // Subtle equator latitude ring
  ctx.save()
  ctx.strokeStyle = isLight ? 'rgba(24,24,27,0.09)' : 'rgba(255,255,255,0.06)'
  ctx.lineWidth = dpr * 0.9
  ctx.beginPath()
  ctx.ellipse(
    cx,
    cy,
    radius,
    Math.max(2, Math.abs(Math.sin(opts.rotX)) * radius),
    0,
    0,
    Math.PI * 2,
  )
  ctx.stroke()
  ctx.restore()

  const cosY = Math.cos(opts.rotY)
  const sinY = Math.sin(opts.rotY)
  const cosX = Math.cos(opts.rotX)
  const sinX = Math.sin(opts.rotX)
  const scaleFactor = (opts.grainSize / 18) * dpr
  let moving = false

  for (let i = 0; i < grains.length; i += 1) {
    const g = grains[i]
    if (!g) continue
    if (opts.stepPhysics) {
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
        moving = true
      } else {
        g.x = g.ox
        g.y = g.oy
        g.z = g.oz
      }
    }

    const x1 = g.x * cosY - g.z * sinY
    const z1 = g.x * sinY + g.z * cosY
    const y2 = g.y * cosX - z1 * sinX
    const z2 = g.y * sinX + z1 * cosX
    if (z2 < -0.25 && !g.land) continue

    const persp = 2.85 / (2.85 - z2)
    const sx = cx + x1 * radius * persp
    const sy = cy + y2 * radius * persp
    const front = Math.max(0, Math.min(1, (z2 + 0.6) / 1.55))

    if (g.beacon && z2 > 0.1) {
      ctx.fillStyle = pal.beacon
      ctx.beginPath()
      ctx.arc(sx, sy, 2.3 * scaleFactor * persp, 0, Math.PI * 2)
      ctx.fill()
      continue
    }

    const rgb = g.land
      ? g.tone > 0.45 && Math.abs(g.lat) < 55
        ? pal.landHi
        : pal.landLo
      : pal.ocean
    const alpha = g.land ? 0.12 + front * 0.88 : 0.06 + front * 0.24
    const sz = (g.land ? 1.45 + front * 0.8 : 0.95) * scaleFactor * persp
    ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha.toFixed(2)})`
    ctx.fillRect(sx - sz * 0.5, sy - sz * 0.5, sz, sz)
  }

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
