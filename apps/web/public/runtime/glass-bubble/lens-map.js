window.__GLASS_BACKDROPS = {
  specimen: '/demo/glass-bubble/optical-specimen.svg',
  amber: '/demo/image-accordion/amber-ridge.svg',
  horizon: '/demo/image-accordion/blue-horizon.svg',
}

window.__GLASS_KEY_STEP = {
  ArrowLeft: [-0.04, 0],
  ArrowRight: [0.04, 0],
  ArrowUp: [0, -0.04],
  ArrowDown: [0, 0.04],
}

window.__stepLensSpring = (pos, vel, target, autoActive) => {
  vel.x = (vel.x + (target.x - pos.x) * 0.18) * 0.72
  vel.y = (vel.y + (target.y - pos.y) * 0.18) * 0.72
  pos.x += vel.x
  pos.y += vel.y
  return (
    !autoActive &&
    Math.abs(target.x - pos.x) < 0.0008 &&
    Math.abs(target.y - pos.y) < 0.0008 &&
    Math.abs(vel.x) < 0.0005 &&
    Math.abs(vel.y) < 0.0005
  )
}

window.__buildSphericalLensMap = () => {
  const dim = 128
  const c = document.createElement('canvas')
  c.width = dim
  c.height = dim
  const ctx = c.getContext('2d')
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
  return c.toDataURL('image/png')
}
