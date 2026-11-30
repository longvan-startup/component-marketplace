'use client'

import { useEffect, useId, useRef, useState } from 'react'
import './glass-bubble.css'
import { type GlassBubbleSceneSize, useGlassBubblePosition } from './use-glass-bubble-position'

export interface GlassBubbleProps {
  image: string
  size?: number
  bend?: number
  corner?: number
  label: string
  instructions: string
  resetLabel: string
  formatPosition: (x: number, y: number) => string
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export function GlassBubble({
  image,
  size = 180,
  bend = 60,
  corner = 20,
  label,
  instructions,
  resetLabel,
  formatPosition,
}: GlassBubbleProps) {
  const sceneRef = useRef<HTMLDivElement>(null)
  const [sceneSize, setSceneSize] = useState<GlassBubbleSceneSize>({ width: 0, height: 0 })
  const filterId = `glass-bubble-${useId().replaceAll(':', '')}`
  const bubbleSize = sceneSize.width
    ? Math.min(clamp(size, 100, 280), sceneSize.width * 0.45, sceneSize.height * 0.82)
    : clamp(size, 100, 280)
  const {
    announcement,
    centerX,
    centerY,
    handleClick,
    handleKeyDown,
    handlePointerDown,
    handlePointerEnd,
    handlePointerMove,
    resetPosition,
  } = useGlassBubblePosition(sceneSize, bubbleSize, formatPosition)

  useEffect(() => {
    const scene = sceneRef.current
    if (!scene) return
    const observer = new ResizeObserver(([entry]) => {
      if (entry) {
        setSceneSize({ width: entry.contentRect.width, height: entry.contentRect.height })
      }
    })
    observer.observe(scene)
    return () => observer.disconnect()
  }, [])

  return (
    <section className="luva-glass-bubble">
      <div
        ref={sceneRef}
        className="luva-glass-bubble__scene"
        style={{ borderRadius: `${clamp(corner, 0, 60)}px` }}
      >
        <div
          className="luva-glass-bubble__image"
          style={{ backgroundImage: `url("${image}")` }}
          aria-hidden="true"
        />
        <button
          type="button"
          aria-label={label}
          aria-describedby={`${filterId}-instructions`}
          className="luva-glass-bubble__lens"
          style={{ left: centerX, top: centerY, width: bubbleSize, height: bubbleSize }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onKeyDown={handleKeyDown}
          onClick={(event) => handleClick(event.detail)}
        >
          <div
            className="luva-glass-bubble__lens-image"
            style={{
              left: bubbleSize / 2 - centerX,
              top: bubbleSize / 2 - centerY,
              width: sceneSize.width,
              height: sceneSize.height,
              backgroundImage: `url("${image}")`,
              filter: `url(#${filterId})`,
            }}
            aria-hidden="true"
          />
        </button>
      </div>
      <div className="luva-glass-bubble__controls">
        <p id={`${filterId}-instructions`}>{instructions}</p>
        <button type="button" onClick={resetPosition}>
          {resetLabel}
        </button>
      </div>
      <p className="luva-glass-bubble__status" role="status" aria-live="polite">
        {announcement}
      </p>
      <svg aria-hidden="true" className="luva-glass-bubble__filters" width="1" height="1">
        <filter id={filterId} x="-15%" y="-15%" width="130%" height="130%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.018 0.024"
            numOctaves="1"
            seed="4"
            result="refraction-map"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="refraction-map"
            scale={clamp(bend, 0, 100) * 0.35}
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </svg>
    </section>
  )
}
