'use client'

import { type CSSProperties, useEffect, useId, useRef, useState } from 'react'
import './glass-bubble.css'
import { getSphericalLensMap } from './glass-lens-map'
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
  size = 196,
  bend = 64,
  corner = 20,
  label,
  instructions,
  resetLabel,
  formatPosition,
}: GlassBubbleProps) {
  const sceneRef = useRef<HTMLDivElement>(null)
  const [sceneSize, setSceneSize] = useState<GlassBubbleSceneSize>({ width: 0, height: 0 })
  const [lensMap, setLensMap] = useState('')
  const filterId = `glass-bubble-${useId().replaceAll(':', '')}`
  const safeBend = clamp(bend, 0, 100)
  const zoom = 1 + (safeBend / 100) * 0.24
  const bubbleSize = sceneSize.width
    ? Math.min(clamp(size, 100, 280), sceneSize.width * 0.45, sceneSize.height * 0.84)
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
    setLensMap(getSphericalLensMap())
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

  const nx = sceneSize.width ? centerX / sceneSize.width : 0.5
  const ny = sceneSize.height ? centerY / sceneSize.height : 0.5
  const glintStyle = {
    '--gx': `${Math.round(42 - (nx - 0.5) * 28)}%`,
    '--gy': `${Math.round(24 - (ny - 0.5) * 16)}%`,
  } as CSSProperties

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
        <div
          className="luva-glass-bubble__caustic"
          style={{
            left: centerX + (nx - 0.5) * 14,
            top: centerY + 14,
            width: bubbleSize * 1.12,
            height: bubbleSize * 1.06,
          }}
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
          <span
            className="luva-glass-bubble__refract"
            style={{ filter: lensMap ? `url(#${filterId})` : undefined }}
            aria-hidden="true"
          >
            <div
              className="luva-glass-bubble__lens-image"
              style={{
                left: bubbleSize / 2 - centerX * zoom,
                top: bubbleSize / 2 - centerY * zoom,
                width: sceneSize.width * zoom,
                height: sceneSize.height * zoom,
                backgroundImage: `url("${image}")`,
              }}
            />
          </span>
          <span className="luva-glass-bubble__rim" aria-hidden="true" />
          <span className="luva-glass-bubble__glint" style={glintStyle} aria-hidden="true" />
        </button>
        <div className="luva-glass-bubble__hud" aria-hidden="true">
          <span>{`X ${Math.round(nx * 100)} · Y ${Math.round(ny * 100)}`}</span>
          <span>{`IOR ${(1.0 + (safeBend / 100) * 0.82).toFixed(2)}`}</span>
        </div>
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
        <filter
          id={filterId}
          x="-12%"
          y="-12%"
          width="124%"
          height="124%"
          colorInterpolationFilters="sRGB"
        >
          {lensMap ? <feImage href={lensMap} result="map" preserveAspectRatio="none" /> : null}
          <feDisplacementMap
            in="SourceGraphic"
            in2="map"
            scale={safeBend * 0.72}
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </svg>
    </section>
  )
}
