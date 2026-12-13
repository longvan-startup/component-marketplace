/** Generates a radial spherical convex optical displacement map as a PNG data URI. */

let cachedMap: string | null = null

export function getSphericalLensMap(): string {
  if (cachedMap) return cachedMap
  if (typeof document === 'undefined') return ''
  const dim = 128
  const canvas = document.createElement('canvas')
  canvas.width = dim
  canvas.height = dim
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''
  const img = ctx.createImageData(dim, dim)
  const d = img.data
  for (let y = 0; y < dim; y += 1) {
    for (let x = 0; x < dim; x += 1) {
      const nx = (x / (dim - 1)) * 2 - 1
      const ny = (y / (dim - 1)) * 2 - 1
      const r = Math.hypot(nx, ny)
      let dx = 0
      let dy = 0
      if (r < 1 && r > 0.0001) {
        const curve = Math.sin(r * Math.PI * 0.5) ** 2.6
        dx = (nx / r) * curve
        dy = (ny / r) * curve
      }
      const i = (y * dim + x) * 4
      d[i] = Math.round(128 - dx * 124)
      d[i + 1] = Math.round(128 - dy * 124)
      d[i + 2] = 128
      d[i + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  cachedMap = canvas.toDataURL('image/png')
  return cachedMap
}
