/**
 * 2D wave-equation water heightfield engine over a procedurally shaded riverbed
 * of wet river stones. Refracts pixels via height-gradient displacement with
 * focused caustic convergence and optical specular glints. Sleeps when calm.
 */
import { buildRiverbed } from './pond-riverbed'

export interface PondSim {
  w: number
  h: number
  prev: Float32Array
  curr: Float32Array
  bed: Uint8ClampedArray
  light?: boolean
}

function clampByte(n: number): number {
  return n < 0 ? 0 : n > 255 ? 255 : n | 0
}

export function createPondSim(w = 264, h = 162, light = false): PondSim {
  return {
    w,
    h,
    prev: new Float32Array(w * h),
    curr: new Float32Array(w * h),
    bed: buildRiverbed(w, h, light),
    light,
  }
}

/** Computes a balanced square-cell grid matching the container aspect ratio. */
export function resolvePondGrid(width: number, height: number): [number, number] {
  const aspect = Math.max(240, width) / Math.max(200, height)
  const gridH = 168
  return [Math.round(Math.max(200, Math.min(340, gridH * aspect))), gridH]
}

/** Seeds three overlapping concentric ripples so the opening frame reads optical. */
export function seedPondRipples(sim: PondSim, damping: number): void {
  castPondDrop(sim, 0.36, 0.44, 185, 5)
  for (let i = 0; i < 16; i += 1) stepPondWave(sim, damping)
  castPondDrop(sim, 0.63, 0.54, 150, 4)
  for (let i = 0; i < 8; i += 1) stepPondWave(sim, damping)
  castPondDrop(sim, 0.47, 0.37, 110, 3)
  stepPondWave(sim, damping)
}

/** Casts a smooth cosine-bell water droplet impulse at normalized `(nx, ny)`. */
export function castPondDrop(
  sim: PondSim,
  nx: number,
  ny: number,
  strength = 155,
  radius = 4,
): void {
  const cx = Math.round(Math.max(2, Math.min(sim.w - 3, nx * sim.w)))
  const cy = Math.round(Math.max(2, Math.min(sim.h - 3, ny * sim.h)))
  const r2 = radius * radius
  for (let dy = -radius; dy <= radius; dy += 1) {
    const py = cy + dy
    if (py <= 1 || py >= sim.h - 2) continue
    for (let dx = -radius; dx <= radius; dx += 1) {
      const px = cx + dx
      if (px <= 1 || px >= sim.w - 2) continue
      const d2 = dx * dx + dy * dy
      if (d2 <= r2) {
        const falloff = Math.cos((Math.sqrt(d2) / radius) * Math.PI * 0.5)
        sim.prev[py * sim.w + px] = (sim.prev[py * sim.w + px] ?? 0) + strength * falloff
      }
    }
  }
}

/** Advances one 2D wave-equation step; returns true while ripple energy remains. */
export function stepPondWave(sim: PondSim, dampingPct: number): boolean {
  const damp = Math.max(0.88, Math.min(0.992, dampingPct / 100))
  const { w, h, prev, curr } = sim
  let maxEnergy = 0
  for (let y = 1; y < h - 1; y += 1) {
    const row = y * w
    for (let x = 1; x < w - 1; x += 1) {
      const i = row + x
      const avg =
        ((prev[i - 1] ?? 0) + (prev[i + 1] ?? 0) + (prev[i - w] ?? 0) + (prev[i + w] ?? 0)) * 0.5
      const next = (avg - (curr[i] ?? 0)) * damp
      curr[i] = next
      const abs = next < 0 ? -next : next
      if (abs > maxEnergy) maxEnergy = abs
    }
  }
  const tmp = sim.prev
  sim.prev = sim.curr
  sim.curr = tmp
  return maxEnergy > 0.08
}

/** Renders refracted riverbed, focused caustic bands, and specular wave rims. */
export function renderPondImage(
  sim: PondSim,
  out: Uint8ClampedArray,
  refraction: number,
  light = Boolean(sim.light),
): void {
  const { w, h, prev, bed } = sim
  const refScale = refraction * 0.056
  for (let y = 0; y < h; y += 1) {
    const row = y * w
    const yUp = y > 0 ? y - 1 : 0
    const yDn = y < h - 1 ? y + 1 : h - 1
    for (let x = 0; x < w; x += 1) {
      const xLt = x > 0 ? x - 1 : 0
      const xRt = x < w - 1 ? x + 1 : w - 1
      const c = prev[row + x] ?? 0
      const left = prev[row + xLt] ?? 0
      const right = prev[row + xRt] ?? 0
      const up = prev[yUp * w + x] ?? 0
      const down = prev[yDn * w + x] ?? 0

      const dx = left - right
      const dy = up - down
      // Negative curvature where wave crest acts as a converging optical lens
      const focus = Math.max(0, c - (left + right + up + down) * 0.25)

      const sx = Math.max(0, Math.min(w - 1, Math.round(x + dx * refScale)))
      const sy = Math.max(0, Math.min(h - 1, Math.round(y + dy * refScale)))
      const srcIdx = (sy * w + sx) * 4
      const dstIdx = (row + x) * 4

      const dir = dx * 0.54 + dy * 0.84
      const slope2 = dx * dx + dy * dy
      const fresnel = Math.min(1, slope2 * 0.00048)

      if (light) {
        const spec = dir > 0 ? Math.min(115, dir * 0.92 + dir * dir * 0.022) : dir * 0.58
        const caustic = Math.min(62, focus * 2.15)
        out[dstIdx] = clampByte((bed[srcIdx] ?? 0) + spec * 0.88 + caustic * 0.86 + fresnel * 24)
        out[dstIdx + 1] = clampByte(
          (bed[srcIdx + 1] ?? 0) + spec * 0.98 + caustic * 0.98 + fresnel * 32,
        )
        out[dstIdx + 2] = clampByte(
          (bed[srcIdx + 2] ?? 0) + spec * 1.04 + caustic * 1.05 + fresnel * 36,
        )
      } else {
        const spec = dir > 0 ? Math.min(138, dir * 0.98 + dir * dir * 0.028) : dir * 0.36
        const caustic = Math.min(68, focus * 2.45)
        // Optical cool cyan (#67e8f9) and slate sky (#cbd5e1) specular blend
        out[dstIdx] = clampByte((bed[srcIdx] ?? 0) + spec * 0.54 + caustic * 0.4 + fresnel * 20)
        out[dstIdx + 1] = clampByte(
          (bed[srcIdx + 1] ?? 0) + spec * 0.96 + caustic * 0.91 + fresnel * 46,
        )
        out[dstIdx + 2] = clampByte(
          (bed[srcIdx + 2] ?? 0) + spec * 1.12 + caustic * 1.02 + fresnel * 56,
        )
      }
      out[dstIdx + 3] = 255
    }
  }
}
