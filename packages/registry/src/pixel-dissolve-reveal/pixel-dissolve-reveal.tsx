'use client'

/**
 * Pixel Dissolve Reveal — Gallery print frame presenting real landscape
 * photographs with crisp square-pixel transitions and an inspection loupe.
 */
import { DEFAULT_PIXEL_SLIDES, type PixelPhotoSlide } from './dissolve-logic'
import { usePixelDissolveCanvas } from './use-pixel-dissolve-canvas'
import './pixel-dissolve-reveal.css'
import './pixel-dissolve-controls.css'

export { DEFAULT_PIXEL_SLIDES_VI, type PixelPhotoSlide } from './dissolve-logic'

export interface PixelDissolveLabels {
  stageLabel: string
  heading: string
  nextPlate: string
  dissolveBtn: string
  hint: string
}

const DEFAULT_LABELS: PixelDissolveLabels = {
  stageLabel: 'Gallery print frame with pixel dissolve transitions',
  heading: 'Selected landscape prints',
  nextPlate: 'Next plate',
  dissolveBtn: 'Replay',
  hint: 'Select a plate or hover over the photograph to inspect pixels',
}

function PixelGridIcon() {
  return (
    <svg className="pdr-icon" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <rect x="1.5" y="1.5" width="4.5" height="4.5" fill="currentColor" />
      <rect x="8" y="1.5" width="4.5" height="4.5" stroke="currentColor" strokeWidth="1.3" />
      <rect x="1.5" y="8" width="4.5" height="4.5" stroke="currentColor" strokeWidth="1.3" />
      <rect x="8" y="8" width="4.5" height="4.5" fill="currentColor" opacity="0.55" />
    </svg>
  )
}

function ArrowRightIcon() {
  return (
    <svg className="pdr-icon" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path
        d="M2.5 7h9M8 3.5 11.5 7 8 10.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function PixelDissolveReveal({
  slides = DEFAULT_PIXEL_SLIDES,
  pixelSize = 18,
  durationMs = 680,
  autoplayTick,
  theme = 'light',
  bare = false,
  labels,
}: {
  slides?: readonly PixelPhotoSlide[]
  pixelSize?: number
  durationMs?: number
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  labels?: Partial<PixelDissolveLabels>
}) {
  const m: PixelDissolveLabels = { ...DEFAULT_LABELS, ...labels }
  const list = slides.length > 0 ? slides : DEFAULT_PIXEL_SLIDES
  const { activeIdx, canvasRef, canvasReady, transitionTo, handlePointerMove, handlePointerLeave } =
    usePixelDissolveCanvas({ list, pixelSize, durationMs, autoplayTick })

  const current = list[activeIdx] ?? list[0]
  const currentAlt = current
    ? (current.alt ?? `${current.title} — ${current.caption}`)
    : m.stageLabel

  return (
    <section
      aria-label={m.stageLabel}
      data-theme={theme}
      className={bare ? 'pdr-root pdr-root--bare' : 'pdr-root'}
    >
      <div className="pdr-mat">
        <div className="pdr-bevel">
          <button
            type="button"
            className="pdr-aperture"
            aria-label={current ? `${currentAlt}. ${m.nextPlate}` : m.nextPlate}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            onClick={() => transitionTo(activeIdx + 1)}
          >
            {current ? (
              <img
                className="pdr-img"
                src={current.imageUrl}
                alt=""
                draggable={false}
                decoding="async"
              />
            ) : null}
            <canvas
              ref={canvasRef}
              className={canvasReady ? 'pdr-canvas pdr-canvas--ready' : 'pdr-canvas'}
            />
          </button>
        </div>

        {current ? (
          <div className="pdr-placard">
            <div className="pdr-meta">
              <p className="pdr-title">{current.title}</p>
              <p className="pdr-caption">{current.caption}</p>
            </div>
            <span className="pdr-counter">
              {activeIdx + 1} / {list.length}
            </span>
          </div>
        ) : null}

        <div className="pdr-controls">
          <nav className="pdr-tabs" aria-label={m.heading}>
            {list.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                className="pdr-tab"
                aria-pressed={idx === activeIdx}
                onClick={() => transitionTo(idx)}
              >
                {slide.title}
              </button>
            ))}
          </nav>

          <div className="pdr-actions">
            <button type="button" className="pdr-btn" onClick={() => transitionTo(activeIdx)}>
              <PixelGridIcon />
              <span>{m.dissolveBtn}</span>
            </button>
            <button
              type="button"
              className="pdr-btn pdr-btn--primary"
              onClick={() => transitionTo(activeIdx + 1)}
            >
              <span>{m.nextPlate}</span>
              <ArrowRightIcon />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
