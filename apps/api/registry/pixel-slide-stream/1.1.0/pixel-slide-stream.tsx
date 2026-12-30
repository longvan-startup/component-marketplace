'use client'

/**
 * Pixel Slide Stream — Sunlit editorial landscape print strip where real
 * photographs assemble from crisp square pixels on entry and disperse on exit.
 */
import './pixel-slide-stream.css'
import './pixel-slide-stream-controls.css'
import { useState } from 'react'
import { DEFAULT_LABELS, type PixelSlideStreamLabels } from './slide-stream-labels'
import { DEFAULT_SLIDE_CARDS, type PixelSlideCard } from './slide-stream-math'
import { useSlideStream } from './use-slide-stream'

export type { PixelSlideStreamLabels } from './slide-stream-labels'
export { DEFAULT_SLIDE_CARDS, type PixelSlideCard } from './slide-stream-math'

export interface PixelSlideStreamProps {
  cards?: readonly PixelSlideCard[]
  pixelSize?: number
  speed?: number
  edgeRatio?: number
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  labels?: Partial<PixelSlideStreamLabels>
}

export function PixelSlideStream({
  cards = DEFAULT_SLIDE_CARDS,
  pixelSize = 8,
  speed = 66,
  edgeRatio = 0.28,
  autoplayTick,
  theme = 'light',
  bare = false,
  labels,
}: PixelSlideStreamProps) {
  const m: PixelSlideStreamLabels = { ...DEFAULT_LABELS, ...labels }
  const isLight = theme === 'light'
  const safePixel = Math.max(5, Math.min(18, Math.round(pixelSize)))
  const safeEdge = Math.max(0.16, Math.min(0.4, edgeRatio))
  const [paused, setPaused] = useState(false)
  const [speedMult, setSpeedMult] = useState<0.6 | 1 | 1.5>(1)

  const { canvasRef, containerRef, onPointerEnter, onPointerLeave } = useSlideStream({
    cards,
    pixelSize: safePixel,
    speed,
    speedMult,
    edgeRatio: safeEdge,
    paused,
    isLight,
    autoplayTick,
    labels: m,
  })

  const displaySpeed = paused ? 0 : Math.round(speed * speedMult)

  return (
    <section
      aria-label={m.stageLabel}
      data-theme={theme}
      data-bare={bare ? 'true' : undefined}
      className="pss-root"
    >
      {!bare ? (
        <div className="pss-header">
          <div className="pss-title-group">
            <span className="pss-status-dot" data-paused={paused ? 'true' : undefined} />
            <h3 className="pss-heading">{m.heading}</h3>
            <span className="pss-readout" aria-live="polite">
              {displaySpeed} {m.speedUnit ?? 'px/s'}
            </span>
          </div>
          <div className="pss-controls">
            <fieldset className="pss-segment" aria-label={m.speedLabel ?? m.heading}>
              {([0.6, 1, 1.5] as const).map((mult) => (
                <button
                  key={mult}
                  type="button"
                  aria-pressed={speedMult === mult}
                  onClick={() => setSpeedMult(mult)}
                  className="pss-seg-btn"
                >
                  {mult === 0.6 ? m.speedSlow : mult === 1 ? m.speedNormal : m.speedFast}
                </button>
              ))}
            </fieldset>
            <button
              type="button"
              aria-pressed={paused}
              onClick={() => setPaused((v) => !v)}
              className="pss-toggle-btn"
            >
              {paused ? (
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 10 10"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M2 1.25 8.5 5 2 8.75Z" />
                </svg>
              ) : (
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 10 10"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <rect x="2" y="1.5" width="2.2" height="7" rx="0.4" />
                  <rect x="5.8" y="1.5" width="2.2" height="7" rx="0.4" />
                </svg>
              )}
              <span>{paused ? m.play : m.pause}</span>
            </button>
          </div>
        </div>
      ) : null}

      <div
        ref={containerRef}
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
        className="pss-stage"
      >
        <canvas ref={canvasRef} className="pss-canvas" />
      </div>
    </section>
  )
}
