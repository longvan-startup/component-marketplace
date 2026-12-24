/**
 * Geometry of the theme switch, ported from the web: a grid of rounded squares,
 * the logo's blocks, blooming outwards from the button. Each tile grows from
 * nothing, turns from 45 degrees to square and loses its rounding.
 */
import { processTransform3d, Skia, type SkPath } from '@shopify/react-native-skia'

/** Share of the whole transition that one tile takes to grow. */
export const TILE_SPAN = 0.45
export const TILE_PX = 110
const OVERLAP = 1.2

export interface Tile {
  x: number
  y: number
  delay: number
  /** which of the three brand shades flashes on it */
  shade: number
}

export function layoutTiles(
  width: number,
  height: number,
  origin: { x: number; y: number },
  size = TILE_PX,
): Tile[] {
  const cells: (Omit<Tile, 'delay'> & { distance: number })[] = []
  for (let row = 0; row * size < height; row += 1) {
    for (let column = 0; column * size < width; column += 1) {
      const x = (column + 0.5) * size
      const y = (row + 0.5) * size
      const distance = Math.hypot(x - origin.x, y - origin.y)
      cells.push({ x, y, shade: (column + row) % 3, distance })
    }
  }
  const farthest = Math.max(1, ...cells.map((cell) => cell.distance))
  return cells.map(({ x, y, shade, distance }) => ({
    x,
    y,
    shade,
    delay: (distance / farthest) * (1 - TILE_SPAN),
  }))
}

export function tileProgress(tile: Tile, progress: number): number {
  'worklet'
  return Math.min(1, Math.max(0, (progress - tile.delay) / TILE_SPAN))
}

/** One tile at `grown` (0 to 1), or null before it starts. */
export function tilePath(tile: Tile, grown: number): SkPath | null {
  'worklet'
  if (grown <= 0) return null
  const eased = 1 - (1 - grown) ** 3
  const half = (TILE_PX * OVERLAP * eased) / 2
  const radius = half * 0.6 * (1 - grown)
  const turn = processTransform3d([
    { translateX: tile.x },
    { translateY: tile.y },
    { rotateZ: ((1 - eased) * Math.PI) / 4 },
  ])
  const square = Skia.XYWHRect(-half, -half, half * 2, half * 2)
  const builder = Skia.PathBuilder.Make()
  builder.addRRect(Skia.RRectXY(square, radius, radius))
  return builder.transform(turn).build()
}
