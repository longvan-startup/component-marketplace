/**
 * Procedural Japanese stone-garden riverbed synthesizer.
 * Generates wet basalt stepping stones, clustered river cobbles, mineral silt
 * grain, soft contact shadows, and cool reflected garden sky light.
 */
interface RiverStone {
  cx: number
  cy: number
  rx: number
  ry: number
  rot: number
  wobbleA: number
  wobbleB: number
  phase: number
  r: number
  g: number
  b: number
  slab: boolean
}

function hash01(seed: number): number {
  let x = (seed ^ 0x9e3779b9) >>> 0
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296
}

function clampByte(n: number): number {
  return n < 0 ? 0 : n > 255 ? 255 : n | 0
}

function makeStonePalette(light: boolean): Array<[number, number, number]> {
  if (light) {
    return [
      [88, 106, 112],
      [112, 130, 132],
      [136, 148, 148],
      [148, 149, 142],
      [74, 94, 100],
      [120, 138, 140],
    ]
  }
  return [
    [25, 39, 45],
    [32, 48, 55],
    [40, 52, 56],
    [21, 33, 39],
    [46, 58, 64],
    [29, 44, 48],
  ]
}

function buildStones(w: number, h: number, light: boolean): RiverStone[] {
  const palette = makeStonePalette(light)
  const scale = Math.min(w, h) / 160
  const stones: RiverStone[] = []

  // Three grounded flat stepping stones (tobi-ishi inspired anchors)
  const slabs: Array<[number, number, number, number, number, number]> = [
    [0.2, 0.72, 24, 15, -0.26, 4],
    [0.54, 0.24, 21, 13, 0.18, 1],
    [0.82, 0.52, 22, 14, -0.34, 0],
  ]
  for (let i = 0; i < slabs.length; i += 1) {
    const def = slabs[i]
    if (!def) continue
    const tint = palette[def[5] % palette.length] ?? [30, 46, 52]
    stones.push({
      cx: def[0] * w,
      cy: def[1] * h,
      rx: def[2] * scale,
      ry: def[3] * scale,
      rot: def[4],
      wobbleA: 0.06,
      wobbleB: 0.04,
      phase: i * 1.9,
      r: tint[0],
      g: tint[1],
      b: tint[2],
      slab: true,
    })
  }

  // Clustered natural river cobbles placed via deterministic jitter
  const count = 42
  for (let i = 0; i < count; i += 1) {
    const u = hash01(i * 17 + 11)
    const v = hash01(i * 31 + 29)
    const rx = (5.5 + hash01(i * 43 + 7) * 11.5) * scale
    const ry = rx * (0.58 + hash01(i * 59 + 3) * 0.34)
    const tint = palette[(i * 3 + 2) % palette.length] ?? [28, 42, 48]
    const shadeVar = 0.88 + hash01(i * 71 + 19) * 0.26
    stones.push({
      cx: (0.04 + u * 0.92) * w,
      cy: (0.05 + v * 0.9) * h,
      rx,
      ry,
      rot: hash01(i * 83 + 5) * Math.PI,
      wobbleA: 0.04 + hash01(i * 97 + 1) * 0.07,
      wobbleB: 0.03 + hash01(i * 101 + 13) * 0.05,
      phase: hash01(i * 113 + 23) * Math.PI * 2,
      r: tint[0] * shadeVar,
      g: tint[1] * shadeVar,
      b: tint[2] * shadeVar,
      slab: false,
    })
  }
  return stones
}

export function buildRiverbed(w: number, h: number, light = false): Uint8ClampedArray {
  const bed = new Uint8ClampedArray(w * h * 4)
  const stones = buildStones(w, h, light)

  for (let y = 0; y < h; y += 1) {
    const ny = y / Math.max(1, h - 1)
    for (let x = 0; x < w; x += 1) {
      const nx = x / Math.max(1, w - 1)
      const grain = (hash01(y * 1021 + x * 73) - 0.5) * (light ? 6.5 : 5.2)
      const fine = (hash01(y * 313 + x * 977) - 0.5) * 3.0

      // Pool water depth gradient + oblique top-left garden sky reflection
      const skyGlow = Math.exp(-((nx - 0.28) ** 2 * 3.6 + (ny - 0.18) ** 2 * 4.4))
      const horizonWash = Math.exp(-((nx - 0.62) ** 2 * 2.8 + (ny - 0.34) ** 2 * 5.2))
      const canopy =
        Math.sin(nx * 14 + ny * 3.2) * Math.cos(nx * 5.5 - ny * 4.0) * (0.5 + 0.5 * (1 - ny))
      const cornerDepth = Math.hypot(nx - 0.5, ny - 0.5)

      let r: number
      let g: number
      let b: number
      if (light) {
        r = 166 + (1 - ny) * 24 + skyGlow * 42 + horizonWash * 18 + canopy * 5 + grain
        g = 192 + (1 - ny) * 22 + skyGlow * 36 + horizonWash * 16 + canopy * 6 + grain
        b = 199 + (1 - ny) * 20 + skyGlow * 32 + horizonWash * 15 + canopy * 6 + grain
        const deepen = Math.max(0.76, 1 - cornerDepth * 0.26)
        r *= deepen
        g *= deepen
        b *= deepen
      } else {
        r = 10 + (1 - ny) * 6 + skyGlow * 20 + horizonWash * 9 + canopy * 2.5 + grain * 0.5
        g = 19 + (1 - ny) * 14 + skyGlow * 33 + horizonWash * 17 + canopy * 4 + grain * 0.65
        b = 24 + (1 - ny) * 19 + skyGlow * 39 + horizonWash * 21 + canopy * 5 + grain * 0.75
        const deepen = Math.max(0.7, 1 - cornerDepth * 0.36)
        r *= deepen
        g *= deepen
        b *= deepen
      }

      for (const s of stones) {
        const dx = x - s.cx
        const dy = y - s.cy
        const bound = Math.max(s.rx, s.ry) * 1.48
        if (dx > bound || dx < -bound || dy > bound || dy < -bound) continue

        const cosR = Math.cos(s.rot)
        const sinR = Math.sin(s.rot)
        const lx = (dx * cosR + dy * sinR) / s.rx
        const ly = (-dx * sinR + dy * cosR) / s.ry
        const ang = Math.atan2(ly, lx)
        const radiusMod =
          1 + Math.sin(ang * 3 + s.phase) * s.wobbleA + Math.cos(ang * 2 - s.phase) * s.wobbleB
        const d2 = (lx * lx + ly * ly) / (radiusMod * radiusMod)

        if (d2 < 1) {
          const z = Math.sqrt(Math.max(0, 1 - d2))
          const bevel = s.slab ? z ** 0.42 : z
          const dirLight = Math.max(0, -lx * 0.48 - ly * 0.56 + bevel * 0.72)
          const specCrown = Math.max(0, -lx * 0.42 - ly * 0.52 + z * 0.75) ** 6
          const shade = (s.slab ? 0.64 : 0.54) + dirLight * (light ? 0.54 : 0.66)
          const edge = Math.min(1, (1 - d2) * (s.slab ? 5.2 : 3.8))
          const sheen = specCrown * (light ? 24 : 18)
          const sr = s.r * shade + sheen + fine * 0.9
          const sg = s.g * shade + sheen * 1.08 + fine
          const sb = s.b * shade + sheen * 1.15 + fine * 1.05
          r = r * (1 - edge) + sr * edge
          g = g * (1 - edge) + sg * edge
          b = b * (1 - edge) + sb * edge
        } else if (d2 < 1.42 && dx > -s.rx * 0.35 && dy > -s.ry * 0.35) {
          const ao = 1 - (1 - (d2 - 1) / 0.42) * (light ? 0.16 : 0.24)
          r *= ao
          g *= ao
          b *= ao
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
