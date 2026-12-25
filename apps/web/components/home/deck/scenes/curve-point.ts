/* the curve M40 320 C196 320 152 44 318 44 */
const X = [40, 196, 152, 318] as const
const Y = [320, 320, 44, 44] as const

function bezier([a, b, c, d]: readonly [number, number, number, number], t: number): number {
  const u = 1 - t
  return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d
}

/** The point of the Why curve at `t`, from 0 at its start to 1 at its end. */
export function curvePoint(t: number): { x: number; y: number } {
  return { x: bezier(X, t), y: bezier(Y, t) }
}
