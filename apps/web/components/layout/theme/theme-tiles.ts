/**
 * Geometry of the theme switch: a grid of rounded squares, the logo's blocks, that
 * bloom outwards from the toggle button. Each tile grows from nothing, turns
 * from 45° to square and loses its rounding, until the tiles cover the screen.
 */

/** Share of the whole transition that one tile takes to grow. */
export const TILE_SPAN = 0.45
/** Full side of a tile relative to its grid cell, so neighbours overlap. */
const OVERLAP = 1.2

export interface Tile {
  /** Centre of the tile. */
  x: number
  y: number
  /** When it starts growing, 0 to 1 - TILE_SPAN of the transition. */
  delay: number
  /** Which of the three brand shades flashes on it. */
  shade: 0 | 1 | 2
}

export function layoutTiles(
  width: number,
  height: number,
  origin: { x: number; y: number },
  size: number,
): Tile[] {
  const cells: { x: number; y: number; distance: number; shade: 0 | 1 | 2 }[] = []
  for (let row = 0; row * size < height; row++) {
    for (let column = 0; column * size < width; column++) {
      const x = (column + 0.5) * size
      const y = (row + 0.5) * size
      const shade = ((column + row) % 3) as 0 | 1 | 2
      cells.push({ x, y, shade, distance: Math.hypot(x - origin.x, y - origin.y) })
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

/** How far one tile has grown, 0 to 1, when the transition is at `progress`. */
export function tileProgress(tile: Tile, progress: number): number {
  return Math.min(1, Math.max(0, (progress - tile.delay) / TILE_SPAN))
}

/** SVG path of one tile at `grown` (0 to 1). Empty before it starts. */
export function tilePath(tile: Tile, grown: number, size: number): string {
  if (grown <= 0) return ''
  const eased = 1 - (1 - grown) ** 3
  const half = (size * OVERLAP * eased) / 2
  const radius = half * 0.6 * (1 - grown)
  const angle = ((1 - eased) * Math.PI) / 4
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const at = (x: number, y: number) =>
    `${(tile.x + x * cos - y * sin).toFixed(1)} ${(tile.y + x * sin + y * cos).toFixed(1)}`
  const inner = half - radius
  return (
    `M${at(-inner, -half)}L${at(inner, -half)}Q${at(half, -half)} ${at(half, -inner)}` +
    `L${at(half, inner)}Q${at(half, half)} ${at(inner, half)}` +
    `L${at(-inner, half)}Q${at(-half, half)} ${at(-half, inner)}` +
    `L${at(-half, -inner)}Q${at(-half, -half)} ${at(-inner, -half)}Z`
  )
}
