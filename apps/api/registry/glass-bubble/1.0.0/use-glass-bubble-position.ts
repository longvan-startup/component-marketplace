import type { KeyboardEvent, PointerEvent } from 'react'
import { useEffect, useRef, useState } from 'react'

export interface GlassBubbleSceneSize {
  width: number
  height: number
}

interface Position {
  x: number
  y: number
}

interface DragState {
  pointerId: number
  offsetX: number
  offsetY: number
}

export function useGlassBubblePosition(
  sceneSize: GlassBubbleSceneSize,
  bubbleSize: number,
  formatPosition: (x: number, y: number) => string,
) {
  const [position, setPosition] = useState<Position>({ x: 0.5, y: 0.5 })
  const [announcement, setAnnouncement] = useState('')
  const positionRef = useRef(position)
  const dragRef = useRef<DragState | null>(null)
  const suppressClickRef = useRef(false)
  const centerX = position.x * sceneSize.width
  const centerY = position.y * sceneSize.height

  function updatePosition(next: Position) {
    const radiusX = sceneSize.width ? bubbleSize / (2 * sceneSize.width) : 0
    const radiusY = sceneSize.height ? bubbleSize / (2 * sceneSize.height) : 0
    const bounded = {
      x: Math.min(1 - radiusX, Math.max(radiusX, next.x)),
      y: Math.min(1 - radiusY, Math.max(radiusY, next.y)),
    }
    positionRef.current = bounded
    setPosition(bounded)
  }

  useEffect(() => {
    const radiusX = sceneSize.width ? bubbleSize / (2 * sceneSize.width) : 0
    const radiusY = sceneSize.height ? bubbleSize / (2 * sceneSize.height) : 0
    const bounded = {
      x: Math.min(1 - radiusX, Math.max(radiusX, positionRef.current.x)),
      y: Math.min(1 - radiusY, Math.max(radiusY, positionRef.current.y)),
    }
    if (bounded.x !== positionRef.current.x || bounded.y !== positionRef.current.y) {
      positionRef.current = bounded
      setPosition(bounded)
    }
  }, [sceneSize.width, sceneSize.height, bubbleSize])

  function handlePointerDown(event: PointerEvent<HTMLButtonElement>) {
    if (event.button !== 0) return
    const scene = event.currentTarget.parentElement
    if (!scene) return
    const bounds = scene.getBoundingClientRect()
    dragRef.current = {
      pointerId: event.pointerId,
      offsetX: event.clientX - bounds.left - centerX,
      offsetY: event.clientY - bounds.top - centerY,
    }
    suppressClickRef.current = false
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function handlePointerMove(event: PointerEvent<HTMLButtonElement>) {
    const drag = dragRef.current
    const scene = event.currentTarget.parentElement
    if (!drag || drag.pointerId !== event.pointerId || !scene) return
    suppressClickRef.current = true
    const bounds = scene.getBoundingClientRect()
    updatePosition({
      x: (event.clientX - bounds.left - drag.offsetX) / bounds.width,
      y: (event.clientY - bounds.top - drag.offsetY) / bounds.height,
    })
  }

  function handlePointerEnd(event: PointerEvent<HTMLButtonElement>) {
    if (dragRef.current?.pointerId === event.pointerId) dragRef.current = null
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const stepX = sceneSize.width ? 24 / sceneSize.width : 0
    const stepY = sceneSize.height ? 24 / sceneSize.height : 0
    const current = positionRef.current
    let next: Position
    switch (event.key) {
      case 'ArrowLeft':
        next = { ...current, x: current.x - stepX }
        break
      case 'ArrowRight':
        next = { ...current, x: current.x + stepX }
        break
      case 'ArrowUp':
        next = { ...current, y: current.y - stepY }
        break
      case 'ArrowDown':
        next = { ...current, y: current.y + stepY }
        break
      case 'Home':
        next = { x: 0.5, y: 0.5 }
        break
      default:
        return
    }
    event.preventDefault()
    updatePosition(next)
    setAnnouncement(formatPosition(Math.round(next.x * 100), Math.round(next.y * 100)))
  }

  function resetPosition() {
    updatePosition({ x: 0.5, y: 0.5 })
    setAnnouncement(formatPosition(50, 50))
  }

  function handleClick(detail: number) {
    if (detail !== 0 && suppressClickRef.current) {
      suppressClickRef.current = false
      return
    }
    suppressClickRef.current = false
    resetPosition()
  }

  return {
    announcement,
    centerX,
    centerY,
    handleClick,
    handleKeyDown,
    handlePointerDown,
    handlePointerEnd,
    handlePointerMove,
    resetPosition,
  }
}
