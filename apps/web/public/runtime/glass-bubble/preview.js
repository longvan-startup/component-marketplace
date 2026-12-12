;(() => {
  const CHANNEL = 'luva-demo'
  const VERSION = 1
  const params = new URLSearchParams(window.location.search)
  const $ = (id) => document.getElementById(id)
  const [scene, image, caustic, lens, refract, lensImage, glint] = [
    'scene',
    'image',
    'caustic',
    'lens',
    'refract',
    'lens-image',
    'glint',
  ].map($)
  const [hudCoords, hudIor, instructions, reset, status, lensMap, displacement] = [
    'hud-coords',
    'hud-ior',
    'instructions',
    'reset',
    'status',
    'lens-map',
    'displacement',
  ].map($)
  const sceneBtns = Array.from(document.querySelectorAll('[data-scene]'))
  const BACKDROPS = window.__GLASS_BACKDROPS || {}
  const KEY_STEP = window.__GLASS_KEY_STEP || {}
  const config = { size: 196, bend: 64, corner: 20 }
  let target = { x: 0.5, y: 0.5 }
  const pos = { x: 0.5, y: 0.5 }
  const vel = { x: 0, y: 0 }
  let drag = null
  let dragMoved = false
  let suppressClick = false
  let rafId = 0
  let autoActive = false
  let autoStart = 0

  document.documentElement.lang = params.get('lang') === 'en' ? 'en' : 'vi'
  document.title = params.get('title') || ''
  lens.setAttribute('aria-label', params.get('label') || '')
  instructions.textContent = params.get('instructions') || ''
  reset.textContent = params.get('reset') || ''

  const mapUrl = window.__buildSphericalLensMap?.() || ''
  if (mapUrl) {
    lensMap.setAttribute('href', mapUrl)
    lensMap.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', mapUrl)
  }

  function setBackdrop(key) {
    const url = BACKDROPS[key] || BACKDROPS.specimen
    image.style.backgroundImage = `url("${url}")`
    lensImage.style.backgroundImage = `url("${url}")`
    for (const btn of sceneBtns) btn.setAttribute('aria-pressed', String(btn.dataset.scene === key))
  }
  setBackdrop('specimen')

  const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
  const announce = () => {
    status.textContent = (params.get('position') || '')
      .replaceAll('{x}', String(Math.round(pos.x * 100)))
      .replaceAll('{y}', String(Math.round(pos.y * 100)))
  }

  function render() {
    const b = scene.getBoundingClientRect()
    if (!b.width || !b.height) return
    const size = Math.min(config.size, b.width * 0.45, b.height * 0.84)
    pos.x = clamp(pos.x, size / (2 * b.width), 1 - size / (2 * b.width))
    pos.y = clamp(pos.y, size / (2 * b.height), 1 - size / (2 * b.height))
    const cx = pos.x * b.width
    const cy = pos.y * b.height
    const zoom = 1 + (config.bend / 100) * 0.24

    scene.style.borderRadius = `${config.corner}px`
    lens.style.cssText = `left:${cx}px;top:${cy}px;width:${size}px;height:${size}px;`
    caustic.style.cssText = `left:${cx + (pos.x - 0.5) * 14}px;top:${cy + 14}px;width:${size * 1.12}px;height:${size * 1.06}px;`
    lensImage.style.cssText = `left:${size / 2 - cx * zoom}px;top:${size / 2 - cy * zoom}px;width:${b.width * zoom}px;height:${b.height * zoom}px;background-image:${image.style.backgroundImage};`
    refract.style.filter = 'url("#refraction")'
    displacement.setAttribute('scale', (config.bend * 0.72).toFixed(1))

    glint.style.setProperty('--gx', `${Math.round(42 - (pos.x - 0.5) * 28)}%`)
    glint.style.setProperty('--gy', `${Math.round(24 - (pos.y - 0.5) * 16)}%`)
    hudCoords.textContent = `X ${Math.round(pos.x * 100)} · Y ${Math.round(pos.y * 100)}`
    hudIor.textContent = `IOR ${(1 + (config.bend / 100) * 0.82).toFixed(2)}`
  }

  function wake() {
    if (rafId) return
    const step = (now) => {
      if (autoActive && !document.hidden && !drag) {
        const t = (now - autoStart) / 1000
        target = { x: 0.5 + Math.sin(t * 1.05) * 0.28, y: 0.5 + Math.sin(t * 2.1) * 0.17 }
      }
      const settled = window.__stepLensSpring(pos, vel, target, autoActive)
      render()
      if (settled) {
        pos.x = target.x
        pos.y = target.y
        render()
        rafId = 0
        return
      }
      rafId = requestAnimationFrame(step)
    }
    rafId = requestAnimationFrame(step)
  }

  const resetPosition = () => {
    autoActive = false
    target = { x: 0.5, y: 0.5 }
    wake()
    announce()
  }

  lens.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return
    autoActive = false
    const b = scene.getBoundingClientRect()
    drag = {
      id: e.pointerId,
      ox: e.clientX - b.left - pos.x * b.width,
      oy: e.clientY - b.top - pos.y * b.height,
    }
    dragMoved = false
    suppressClick = false
    lens.setPointerCapture(e.pointerId)
  })
  lens.addEventListener('pointermove', (e) => {
    if (!drag || drag.id !== e.pointerId) return
    const b = scene.getBoundingClientRect()
    dragMoved = true
    suppressClick = true
    target = {
      x: (e.clientX - b.left - drag.ox) / b.width,
      y: (e.clientY - b.top - drag.oy) / b.height,
    }
    wake()
  })
  const endDrag = (e) => {
    if (!drag || drag.id !== e.pointerId) return
    drag = null
    if (e.type === 'pointercancel') suppressClick = false
    else if (dragMoved) announce()
  }
  lens.addEventListener('pointerup', endDrag)
  lens.addEventListener('pointercancel', endDrag)
  lens.addEventListener('click', (e) => {
    if (e.detail !== 0 && suppressClick) {
      suppressClick = false
      return
    }
    suppressClick = false
    resetPosition()
  })
  lens.addEventListener('keydown', (e) => {
    if (e.key === 'Home') {
      e.preventDefault()
      resetPosition()
      return
    }
    const delta = KEY_STEP[e.key]
    if (!delta) return
    e.preventDefault()
    target = { x: target.x + delta[0], y: target.y + delta[1] }
    autoActive = false
    wake()
    announce()
  })
  reset.addEventListener('click', resetPosition)
  for (const btn of sceneBtns) btn.addEventListener('click', () => setBackdrop(btn.dataset.scene))

  window.addEventListener('message', (e) => {
    if (e.source !== window.parent) return
    const msg = e.data
    if (!msg || msg.source !== CHANNEL || msg.version !== VERSION) return
    if (msg.type === 'autoplay' && typeof msg.on === 'boolean') {
      autoActive = msg.on
      if (autoActive) {
        autoStart = performance.now()
        wake()
      } else resetPosition()
      return
    }
    if (msg.type !== 'knobs' || !msg.values) return
    if (typeof msg.values.size === 'number') config.size = clamp(msg.values.size, 100, 280)
    if (typeof msg.values.bend === 'number') config.bend = clamp(msg.values.bend, 0, 100)
    if (typeof msg.values.corner === 'number') config.corner = clamp(msg.values.corner, 0, 60)
    render()
  })

  new ResizeObserver(render).observe(scene)
  render()
  window.parent.postMessage({ source: CHANNEL, version: VERSION, type: 'ready' }, '*')
})()
