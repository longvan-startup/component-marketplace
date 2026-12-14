/**
 * Photorealistic 2D wave-equation water heightfield engine over a procedurally
 * shaded riverbed of smooth dark stones, refracting pixels by Snell gradient
 * displacement with Fresnel specular caustics. Sleeps when ripples calm.
 */
export interface PondSim {
  w: number
  h: number
  prev: Float32Array
  curr: Float32Array
  bed: Uint8ClampedArray
}

function clampByte(n: number): number {
  return n < 0 ? 0 : n > 255 ? 255 : n | 0
}

/** Synthesizes a dark twilight riverbed with shaded submerged pebbles & soft moon reflection. */
function buildRiverbed(w: number, h: number): Uint8ClampedArray {
  const bed = new Uint8ClampedArray(w * h * 4)
  const pebbles = Array.from({ length: 28 }, (_, i) => {
    const s = Math.sin(i * 12.9898 + 4.1414) * 43758.5453
    const f1 = s - Math.floor(s)
    const s2 = Math.sin(i * 78.233 + 1.23) * 19341.123
    const f2 = s2 - Math.floor(s2)
    return {
      cx: (0.08 + f1 * 0.84) * w,
      cy: (0.1 + f2 * 0.8) * h,
      rx: 7 + (i % 5) * 3.4,
      ry: 5 + ((i * 3) % 5) * 2.5,
      rot: f1 * Math.PI,
      tint: i % 3 === 0 ? [34, 48, 56] : i % 3 === 1 ? [44, 52, 54] : [26, 40, 48],
    }
  })

  for (let y = 0; y < h; y += 1) {
    const ny = y / h
    for (let x = 0; x < w; x += 1) {
      const nx = x / w
      const nHash = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453
      const grain = (nHash - Math.floor(nHash) - 0.5) * 4.5
      // Deep slate-teal pond gradient + soft twilight sky reflection in upper-left
      const skyGlow = Math.exp(-((nx - 0.32) ** 2 * 5 + (ny - 0.24) ** 2 * 6)) * 28
      let r = 8 + ny * 6 + skyGlow * 0.72 + grain * 0.4
      let g = 21 + (1 - ny) * 10 + skyGlow * 0.92 + grain * 0.5
      let b = 30 + (1 - ny) * 16 + skyGlow * 1.15 + grain * 0.6

      for (const p of pebbles) {
        const dx = x - p.cx
        const dy = y - p.cy
        if (Math.abs(dx) > p.rx * 1.6 || Math.abs(dy) > p.ry * 1.6) continue
        const c = Math.cos(p.rot)
        const s = Math.sin(p.rot)
        const lx = (dx * c + dy * s) / p.rx
        const ly = (-dx * s + dy * c) / p.ry
        const d2 = lx * lx + ly * ly
        if (d2 < 1) {
          const z = Math.sqrt(1 - d2)
          const shade = 0.55 + Math.max(0, -lx * 0.45 - ly * 0.55 + z * 0.75) * 0.62
          const edge = Math.min(1, (1 - d2) * 3.5)
          r = r * (1 - edge) + (p.tint[0] ?? 30) * shade * edge
          g = g * (1 - edge) + (p.tint[1] ?? 44) * shade * edge
          b = b * (1 - edge) + (p.tint[2] ?? 52) * shade * edge
        } else if (d2 < 1.38 && dx > -1 && dy > -1) {
          r *= 0.88
          g *= 0.88
          b *= 0.88
        }
      }
      const idx = (y * w + x) * 4
      bed[idx] = clampByte(r)
      bed[idx + 1] = clampByte(g)
      bed[idx + 2] = clampByte(b)
      bed[idx + 3] = 255
    }
  }
  return bed
}

export function createPondSim(w = 216, h = 132): PondSim {
  return {
    w,
    h,
    prev: new Float32Array(w * h),
    curr: new Float32Array(w * h),
    bed: buildRiverbed(w, h),
  }
}

/** Casts a smooth Gaussian water droplet impulse at normalized coords `(nx, ny)`. */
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

/** Advances one 2D wave-equation step and returns true while ripple energy remains active. */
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

/** Renders refracted riverbed + Fresnel specular wave caustics into an ImageData buffer. */
export function renderPondImage(sim: PondSim, out: Uint8ClampedArray, refraction: number): void {
  const { w, h, prev, bed } = sim
  const refScale = refraction * 0.055
  for (let y = 0; y < h; y += 1) {
    const row = y * w
    const yUp = y > 0 ? y - 1 : 0
    const yDn = y < h - 1 ? y + 1 : h - 1
    for (let x = 0; x < w; x += 1) {
      const xLt = x > 0 ? x - 1 : 0
      const xRt = x < w - 1 ? x + 1 : w - 1
      const dx = (prev[row + xLt] ?? 0) - (prev[row + xRt] ?? 0)
      const dy = (prev[yUp * w + x] ?? 0) - (prev[yDn * w + x] ?? 0)

      const sx = Math.max(0, Math.min(w - 1, Math.round(x + dx * refScale)))
      const sy = Math.max(0, Math.min(h - 1, Math.round(y + dy * refScale)))
      const srcIdx = (sy * w + sx) * 4
      const dstIdx = (row + x) * 4

      const light = dx * 0.58 + dy * 0.78
      const spec = light > 0 ? Math.min(130, light * 0.95 + light * light * 0.032) : light * 0.38
      out[dstIdx] = clampByte((bed[srcIdx] ?? 0) + spec * 0.78)
      out[dstIdx + 1] = clampByte((bed[srcIdx + 1] ?? 0) + spec * 0.96)
      out[dstIdx + 2] = clampByte((bed[srcIdx + 2] ?? 0) + spec * 1.15)
      out[dstIdx + 3] = 255
    }
  }
}
