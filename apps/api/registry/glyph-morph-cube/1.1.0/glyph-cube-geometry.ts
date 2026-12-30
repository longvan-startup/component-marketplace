/**
 * Stationary architectural isometric 3D cube lattice geometry for GlyphMorphCube.
 * Projects top, left, and right cube faces cleanly with zero rotation so pointer
 * hover cleanly morphs matrix dots into symbols, digits, or binary glyphs.
 */
export type GlyphFace = 'top' | 'left' | 'right'
export type GlyphSetMode = 'symbols' | 'numbers' | 'binary'
export type GlyphMorphShape = 'cube' | 'mountain'

export interface CubeLatticeDot {
  /** Normalized isometric coords in [-1, 1] range. */
  nx: number
  ny: number
  face: GlyphFace
  seed: number
  /** Current morph energy [0..1]: 0 = crisp dot, > 0.14 = active glyph. */
  energy: number
  /** Diagonal coordinate for sweep pulse animations. */
  diag: number
}

export const GLYPH_SETS: Record<GlyphSetMode, string> = {
  symbols: '#@%*+=/&~^',
  numbers: '0123456789',
  binary: '01',
}

const COS30 = Math.cos(Math.PI / 6)
const SIN30 = 0.5

function isoProject(u: number, v: number, w: number): [number, number] {
  return [(u - w) * COS30, (u + w) * SIN30 - v]
}

/** Builds a crisp 3-face isometric dot lattice with deduplicated shared edges. */
export function buildIsometricCubeDots(density: number): CubeLatticeDot[] {
  const n = Math.max(7, Math.min(15, Math.round(density)))
  const dots: CubeLatticeDot[] = []
  const seen = new Set<string>()

  const pushPoint = (u: number, v: number, w: number, face: GlyphFace, idx: number) => {
    const [ix, iy] = isoProject(u, v, w)
    const key = `${Math.round(ix * 1000)}:${Math.round(iy * 1000)}`
    if (seen.has(key)) return
    seen.add(key)
    dots.push({
      nx: ix / (2 * COS30),
      ny: iy / 2,
      face,
      seed: (idx * 31 + face.charCodeAt(0) * 17) & 1023,
      energy: 0,
      diag: (ix + iy + 2) * 0.25,
    })
  }

  let idx = 0
  for (let a = 0; a < n; a += 1) {
    const fa = (a / (n - 1)) * 2 - 1
    for (let b = 0; b < n; b += 1) {
      const fb = (b / (n - 1)) * 2 - 1
      pushPoint(fa, 1, fb, 'top', idx++)
      pushPoint(fa, fb, 1, 'left', idx++)
      pushPoint(1, fb, fa, 'right', idx++)
    }
  }
  return dots
}

export function pickCubeGlyph(mode: GlyphSetMode, seed: number, tick: number): string {
  const chars = GLYPH_SETS[mode]
  return chars[(seed + tick) % chars.length] ?? '#'
}

/** Smooth piecewise alpine ridge profile returning normalized height [0..1] for u in [0, 1]. */
function ridgeProfile(u: number, peaks: readonly (readonly [number, number, number])[]): number {
  let h = 0.08
  for (const [center, amp, width] of peaks) {
    const d = Math.abs(u - center) / width
    if (d < 1) {
      const slope = (1 - d) ** 1.35
      h = Math.max(h, amp * slope)
    }
  }
  return h
}

/**
 * Sculpted 3-layer alpine mountain silhouette built from the exact same
 * dot-to-glyph lattice engine as the isometric cube.
 */
export function buildMountainRidgeDots(density: number): CubeLatticeDot[] {
  const cols = Math.max(38, Math.min(68, Math.round(density * 5.2)))
  const rows = Math.max(14, Math.min(24, Math.round(density * 1.75)))
  const dots: CubeLatticeDot[] = []

  const summitPeaks: readonly (readonly [number, number, number])[] = [
    [0.18, 0.56, 0.24],
    [0.44, 0.92, 0.28],
    [0.72, 0.78, 0.26],
    [0.91, 0.48, 0.2],
  ]
  const midPeaks: readonly (readonly [number, number, number])[] = [
    [0.08, 0.44, 0.22],
    [0.31, 0.62, 0.24],
    [0.6, 0.58, 0.25],
    [0.84, 0.52, 0.22],
  ]
  const forePeaks: readonly (readonly [number, number, number])[] = [
    [0.22, 0.34, 0.26],
    [0.52, 0.38, 0.28],
    [0.78, 0.32, 0.26],
  ]

  let idx = 0
  for (let r = 0; r < rows; r += 1) {
    const v = 1 - r / (rows - 1) // 1 = top of sky, 0 = base of valley
    const stagger = r % 2 === 1 ? 0.5 / cols : 0
    for (let c = 0; c < cols; c += 1) {
      const u = Math.min(1, c / (cols - 1) + stagger)
      const hSummit = ridgeProfile(u, summitPeaks)
      const hMid = ridgeProfile(u, midPeaks)
      const hFore = ridgeProfile(u, forePeaks)
      const maxH = Math.max(hSummit, hMid, hFore)
      if (v > maxH) continue

      const face: GlyphFace = v <= hFore ? 'right' : v <= hMid ? 'left' : 'top'
      dots.push({
        nx: u * 2 - 1,
        ny: (1 - v) * 2 - 1,
        face,
        seed: (idx * 37 + r * 19 + c * 11) & 1023,
        energy: 0,
        diag: u * 0.8 + (1 - v) * 0.2,
      })
      idx += 1
    }
  }
  return dots
}
