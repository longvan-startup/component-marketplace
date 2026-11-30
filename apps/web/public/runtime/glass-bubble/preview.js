;(() => {
  const CHANNEL = 'luva-demo'
  const VERSION = 1
  const params = new URLSearchParams(window.location.search)
  const scene = document.getElementById('scene')
  const image = document.getElementById('image')
  const lens = document.getElementById('lens')
  const lensImage = document.getElementById('lens-image')
  const instructions = document.getElementById('instructions')
  const reset = document.getElementById('reset')
  const status = document.getElementById('status')
  const displacement = document.getElementById('displacement')
  const config = { size: 180, bend: 60, corner: 20 }
  let position = { x: 0.5, y: 0.5 }
  let drag = null
  let dragMoved = false
  let suppressClick = false
  let centerX = 0
  let centerY = 0
  let bubbleSize = 0

  document.documentElement.lang = params.get('lang') === 'en' ? 'en' : 'vi'
  document.title = params.get('title') || ''
  lens.setAttribute('aria-label', params.get('label') || '')
  instructions.textContent = params.get('instructions') || ''
  reset.textContent = params.get('reset') || ''

  const imageUrl = '/demo/image-accordion/violet-dunes.svg'
  image.style.backgroundImage = `url("${imageUrl}")`
  lensImage.style.backgroundImage = `url("${imageUrl}")`

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value))
  }

  function announcePosition() {
    const template = params.get('position') || ''
    status.textContent = template
      .replaceAll('{x}', String(Math.round(position.x * 100)))
      .replaceAll('{y}', String(Math.round(position.y * 100)))
  }

  function render() {
    const bounds = scene.getBoundingClientRect()
    if (!bounds.width || !bounds.height) return
    bubbleSize = Math.min(config.size, bounds.width * 0.45, bounds.height * 0.82)
    const radiusX = bubbleSize / (2 * bounds.width)
    const radiusY = bubbleSize / (2 * bounds.height)
    position = {
      x: clamp(position.x, radiusX, 1 - radiusX),
      y: clamp(position.y, radiusY, 1 - radiusY),
    }
    centerX = position.x * bounds.width
    centerY = position.y * bounds.height
    scene.style.borderRadius = `${config.corner}px`
    lens.style.left = `${centerX}px`
    lens.style.top = `${centerY}px`
    lens.style.width = `${bubbleSize}px`
    lens.style.height = `${bubbleSize}px`
    lensImage.style.left = `${bubbleSize / 2 - centerX}px`
    lensImage.style.top = `${bubbleSize / 2 - centerY}px`
    lensImage.style.width = `${bounds.width}px`
    lensImage.style.height = `${bounds.height}px`
    lensImage.style.filter = 'url("#refraction")'
    displacement.setAttribute('scale', String(config.bend * 0.35))
  }

  function moveTo(x, y) {
    position = { x, y }
    render()
  }

  function resetPosition() {
    moveTo(0.5, 0.5)
    announcePosition()
  }

  lens.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return
    const bounds = scene.getBoundingClientRect()
    drag = {
      pointerId: event.pointerId,
      offsetX: event.clientX - bounds.left - centerX,
      offsetY: event.clientY - bounds.top - centerY,
    }
    dragMoved = false
    suppressClick = false
    lens.setPointerCapture(event.pointerId)
  })

  lens.addEventListener('pointermove', (event) => {
    if (!drag || drag.pointerId !== event.pointerId) return
    const bounds = scene.getBoundingClientRect()
    dragMoved = true
    suppressClick = true
    moveTo(
      (event.clientX - bounds.left - drag.offsetX) / bounds.width,
      (event.clientY - bounds.top - drag.offsetY) / bounds.height,
    )
  })

  function endPointer(event) {
    if (!drag || drag.pointerId !== event.pointerId) return
    drag = null
    if (event.type === 'pointercancel') {
      suppressClick = false
    } else if (dragMoved) {
      announcePosition()
    }
  }

  lens.addEventListener('pointerup', endPointer)
  lens.addEventListener('pointercancel', endPointer)
  lens.addEventListener('click', (event) => {
    if (event.detail !== 0 && suppressClick) {
      suppressClick = false
      return
    }
    suppressClick = false
    resetPosition()
  })
  lens.addEventListener('keydown', (event) => {
    const bounds = scene.getBoundingClientRect()
    const current = position
    const next = { ...current }
    if (event.key === 'ArrowLeft') next.x -= 24 / bounds.width
    else if (event.key === 'ArrowRight') next.x += 24 / bounds.width
    else if (event.key === 'ArrowUp') next.y -= 24 / bounds.height
    else if (event.key === 'ArrowDown') next.y += 24 / bounds.height
    else if (event.key === 'Home') {
      event.preventDefault()
      resetPosition()
      return
    } else return
    event.preventDefault()
    moveTo(next.x, next.y)
    announcePosition()
  })
  reset.addEventListener('click', resetPosition)

  window.addEventListener('message', (event) => {
    if (event.source !== window.parent) return
    const message = event.data
    if (!message || message.source !== CHANNEL || message.version !== VERSION) return
    if (message.type !== 'knobs' || !message.values) return
    if (typeof message.values.size === 'number') {
      config.size = clamp(message.values.size, 100, 280)
    }
    if (typeof message.values.bend === 'number') {
      config.bend = clamp(message.values.bend, 0, 100)
    }
    if (typeof message.values.corner === 'number') {
      config.corner = clamp(message.values.corner, 0, 60)
    }
    render()
  })

  new ResizeObserver(render).observe(scene)
  window.parent.postMessage({ source: CHANNEL, version: VERSION, type: 'ready' }, '*')
})()
