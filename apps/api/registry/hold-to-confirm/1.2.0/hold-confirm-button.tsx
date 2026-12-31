'use client'

/**
 * Dual-layer precision hold-sweep button with SVG circular progress ring,
 * clip-path contrast inversion, emerald confirmation state, and recoil cue.
 */
import type { KeyboardEvent, PointerEvent } from 'react'

export type HoldTone = 'danger' | 'neutral'

const CIRCUMFERENCE = 2 * Math.PI * 9.5

export interface HoldConfirmButtonProps {
  tone?: HoldTone
  pct: number
  holding: boolean
  confirming?: boolean
  locked: boolean
  recoilFlash: boolean
  remainingSec: string
  idleLabel: string
  holdingLabel: string
  confirmingLabel?: string
  doneLabel: string
  idleMeta: string
  confirmingCue?: string
  lockedCue: string
  onStart: () => void
  onEnd: () => void
}

export function HoldConfirmButton({
  tone = 'danger',
  pct,
  holding,
  confirming = false,
  locked,
  recoilFlash,
  remainingSec,
  idleLabel,
  holdingLabel,
  confirmingLabel = 'Confirming...',
  doneLabel,
  idleMeta,
  confirmingCue = '',
  lockedCue,
  onStart,
  onEnd,
}: HoldConfirmButtonProps) {
  const displayPct = locked || confirming ? 1 : pct
  const dashOffset = CIRCUMFERENCE * (1 - displayPct)
  const mainLabel = locked
    ? doneLabel
    : confirming
      ? confirmingLabel
      : holding
        ? holdingLabel
        : idleLabel
  const rightMeta = locked
    ? lockedCue === doneLabel
      ? ''
      : lockedCue
    : confirming
      ? confirmingCue
      : displayPct > 0.01
        ? `${remainingSec}s`
        : idleMeta

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (confirming) return
    if (e.pointerType === 'mouse' && e.button !== 0) return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    onStart()
  }

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== ' ' && e.key !== 'Enter') return
    if (confirming) {
      e.preventDefault()
      return
    }
    if (!e.repeat) {
      e.preventDefault()
      onStart()
    }
  }

  const onKeyUp = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== ' ' && e.key !== 'Enter') return
    e.preventDefault()
    if (!confirming) onEnd()
  }

  const renderContent = (inverted: boolean) => (
    <>
      <span className="htc-btn-main">
        <svg viewBox="0 0 24 24" className="htc-ring" aria-hidden="true">
          <circle
            cx="12"
            cy="12"
            r="9.5"
            fill="none"
            stroke={inverted ? 'currentColor' : 'var(--htc-btn-track)'}
            strokeOpacity={inverted ? 0.34 : 1}
            strokeWidth="2"
          />
          {confirming ? (
            <circle
              className="htc-spinner"
              cx="12"
              cy="12"
              r="9.5"
              fill="none"
              stroke={inverted ? 'currentColor' : 'var(--htc-btn-ring)'}
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeDasharray="40 20"
            />
          ) : (
            <circle
              cx="12"
              cy="12"
              r="9.5"
              fill="none"
              stroke={inverted ? 'currentColor' : 'var(--htc-btn-ring)'}
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 12 12)"
            />
          )}
          {locked ? (
            <path
              className="htc-check"
              d="M8.4 12.2l2.4 2.4 4.8-5.1"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : confirming ? null : (
            <circle
              cx="12"
              cy="12"
              r="2.4"
              fill={inverted ? 'currentColor' : 'var(--htc-btn-ring)'}
            />
          )}
        </svg>
        <span className="htc-btn-label">{mainLabel}</span>
      </span>
      <span className="htc-btn-meta">{rightMeta}</span>
    </>
  )

  return (
    <button
      type="button"
      data-hold-actuator=""
      data-tone={tone}
      data-holding={holding ? 'true' : 'false'}
      data-confirming={confirming ? 'true' : 'false'}
      data-locked={locked ? 'true' : 'false'}
      data-recoil={recoilFlash ? 'true' : 'false'}
      aria-pressed={locked}
      aria-busy={confirming || undefined}
      aria-disabled={confirming || undefined}
      onPointerDown={onPointerDown}
      onPointerUp={onEnd}
      onPointerCancel={onEnd}
      onBlur={onEnd}
      onKeyDown={onKeyDown}
      onKeyUp={onKeyUp}
      onContextMenu={(e) => e.preventDefault()}
      className="htc-btn"
    >
      <span className="htc-btn-layer">{renderContent(false)}</span>
      <span
        aria-hidden="true"
        style={{ clipPath: `inset(0 ${((1 - displayPct) * 100).toFixed(2)}% 0 0)` }}
        className="htc-btn-sweep"
      >
        {renderContent(true)}
      </span>
    </button>
  )
}
