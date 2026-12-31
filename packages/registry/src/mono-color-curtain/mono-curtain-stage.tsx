'use client'

import { type PointerEvent, type RefObject, useEffect, useState } from 'react'
import { EditorialCoastalArt } from './mono-curtain-art'

interface MonoCurtainStageProps {
  bwRef: RefObject<HTMLDivElement | null>
  lineRef: RefObject<HTMLDivElement | null>
  physRef: { current: { cur: number; target: number; dragging: boolean } }
  effectivePos: number
  isControlled: boolean
  isTwoImage: boolean
  contrast: number
  readout: number
  beforeImageUrl: string
  afterImageUrl: string
  imageAlt: string
  handleLabel: string
  theme: 'dark' | 'light'
  bare: boolean
  onJump: (pct: number) => void
}

export function MonoCurtainStage({
  bwRef,
  lineRef,
  physRef,
  effectivePos,
  isControlled,
  isTwoImage,
  contrast,
  readout,
  beforeImageUrl,
  afterImageUrl,
  imageAlt,
  handleLabel,
  theme,
  bare,
  onJump,
}: MonoCurtainStageProps) {
  const [afterFailed, setAfterFailed] = useState(false)
  const [beforeFailed, setBeforeFailed] = useState(false)

  useEffect(() => {
    if (afterImageUrl) setAfterFailed(false)
  }, [afterImageUrl])

  useEffect(() => {
    if (beforeImageUrl) setBeforeFailed(false)
  }, [beforeImageUrl])

  const updatePointer = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    onJump(((event.clientX - rect.left) / Math.max(1, rect.width)) * 100)
  }

  const showAfterPhoto = !afterFailed && Boolean(afterImageUrl)
  const showBeforePhoto = isTwoImage ? !beforeFailed && Boolean(beforeImageUrl) : showAfterPhoto

  return (
    <div className="mcc-aperture" data-theme={bare ? theme : undefined}>
      <div
        role="slider"
        tabIndex={0}
        aria-label={handleLabel}
        aria-valuemin={4}
        aria-valuemax={96}
        aria-valuenow={readout}
        aria-valuetext={`${readout}%`}
        onPointerDown={(e) => {
          physRef.current.dragging = true
          e.currentTarget.dataset.dragging = 'true'
          e.currentTarget.setPointerCapture(e.pointerId)
          updatePointer(e)
        }}
        onPointerMove={(e) => {
          if (!physRef.current.dragging) return
          updatePointer(e)
        }}
        onPointerUp={(e) => {
          physRef.current.dragging = false
          delete e.currentTarget.dataset.dragging
        }}
        onPointerCancel={(e) => {
          physRef.current.dragging = false
          delete e.currentTarget.dataset.dragging
        }}
        onKeyDown={(e) => {
          const step = e.shiftKey ? 1 : 6
          const base = isControlled ? effectivePos : physRef.current.target
          if (e.key === 'ArrowLeft') {
            e.preventDefault()
            onJump(base - step)
          } else if (e.key === 'ArrowRight') {
            e.preventDefault()
            onJump(base + step)
          } else if (e.key === 'Home') {
            e.preventDefault()
            onJump(4)
          } else if (e.key === 'End') {
            e.preventDefault()
            onJump(96)
          }
        }}
        className="mcc-stage"
      >
        <div className="mcc-layer">
          {showAfterPhoto ? (
            <img
              src={afterImageUrl}
              alt={imageAlt}
              draggable={false}
              onError={() => setAfterFailed(true)}
            />
          ) : (
            <EditorialCoastalArt />
          )}
        </div>
        <div
          ref={bwRef}
          className="mcc-layer"
          style={{
            clipPath: `inset(0 ${(100 - effectivePos).toFixed(2)}% 0 0)`,
            filter: isTwoImage ? undefined : `grayscale(1) contrast(${contrast}%) brightness(1.02)`,
          }}
        >
          {showBeforePhoto ? (
            <img
              src={beforeImageUrl}
              alt=""
              aria-hidden="true"
              draggable={false}
              onError={() => (isTwoImage ? setBeforeFailed(true) : setAfterFailed(true))}
            />
          ) : (
            <EditorialCoastalArt />
          )}
        </div>
        <div
          ref={lineRef}
          aria-hidden="true"
          className="mcc-divider"
          style={{ left: `${effectivePos}%` }}
        >
          <span className="mcc-handle">
            <span className="mcc-handle-core">
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                width="14"
                height="14"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M6 4.5 2.5 8 6 11.5M10 4.5 13.5 8 10 11.5" />
              </svg>
            </span>
          </span>
        </div>
      </div>
    </div>
  )
}
