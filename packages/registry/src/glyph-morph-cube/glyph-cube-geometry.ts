/**
 * Stationary architectural isometric 3D cube lattice geometry for GlyphMorphCube.
 * Projects top, left, and right cube faces cleanly with zero rotation so pointer
 * hover cleanly morphs matrix dots into symbols, digits, or binary glyphs.
 */
export type GlyphFace = 'top' | 'left' | 'right'
export type GlyphSetMode = 'symbols' | 'numbers' | 'binary'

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
