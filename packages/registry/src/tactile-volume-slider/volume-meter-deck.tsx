'use client'

/** Recessed LED ladder track, logarithmic dB scale, and machined mute/max key row. */
import { type KeyboardEvent, type PointerEvent, useRef, useState, type WheelEvent } from 'react'
import type { TactileVolumeLabels } from './volume-labels'
import {
  DB_SCALE_MARKS,
  type VolumeBarSpec,
  type VolumeBarTone,
  type VolumeTier,
} from './volume-math'
import { VolumeSpeakerIcon } from './volume-speaker-icon'

const BAR_TONE_CLASS: Record<VolumeBarTone, string> = {
  emerald: 'tvs-bar-emerald',
  lime: 'tvs-bar-lime',
  amber: 'tvs-bar-amber',
  crimson: 'tvs-bar-crimson',
}

interface VolumeMeterDeckProps {
  effectiveVol: number
  volume: number
  muted: boolean
  tier: VolumeTier
  bars: VolumeBarSpec[]
  decibelsText: string
  labels: TactileVolumeLabels
  onUpdateVolume: (next: number) => void
  onToggleMute: () => void
}

export function VolumeMeterDeck({
  effectiveVol,
  volume,
  muted,
  tier,
  bars,
  decibelsText,
  labels,
  onUpdateVolume,
  onToggleMute,
}: VolumeMeterDeckProps) {
  const [edgeStretch, setEdgeStretch] = useState(0)
  const trackRef = useRef<HTMLDivElement>(null)
  const draggingRef = useRef(false)

  const scrubFromClientX = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect()
    if (!rect || rect.width <= 0) return
    const ratio = (clientX - rect.left) / rect.width
    if (ratio < 0) setEdgeStretch(Math.max(-6, ratio * 24))
    else if (ratio > 1) setEdgeStretch(Math.min(6, (ratio - 1) * 24))
    else setEdgeStretch(0)
    onUpdateVolume(ratio * 100)
  }

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    scrubFromClientX(e.clientX)
  }

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return
    scrubFromClientX(e.clientX)
  }

  const onUp = () => {
    draggingRef.current = false
    setEdgeStretch(0)
  }

  const onWheel = (e: WheelEvent<HTMLDivElement>) => {
    e.preventDefault()
    onUpdateVolume(volume + (e.deltaY < 0 ? 4 : -4))
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault()
      onUpdateVolume(volume + 5)
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault()
      onUpdateVolume(volume - 5)
    } else if (e.key === 'Home') {
      e.preventDefault()
      onUpdateVolume(0)
    } else if (e.key === 'End') {
      e.preventDefault()
      onUpdateVolume(100)
    } else if (e.key === 'm' || e.key === 'M') {
      e.preventDefault()
      onToggleMute()
    }
  }

  const stretchOrigin =
    edgeStretch < 0 ? 'left center' : edgeStretch > 0 ? 'right center' : 'center'
  const deckStyle =
    edgeStretch !== 0
      ? { transform: `translateX(${edgeStretch}px) scaleX(1.018)`, transformOrigin: stretchOrigin }
      : undefined

  return (
    <div className="tvs-deck" style={deckStyle}>
      <button
        type="button"
        aria-pressed={muted}
        aria-label={muted ? labels.unmuteToggle : labels.muteToggle}
        onClick={onToggleMute}
        className={muted ? 'tvs-key tvs-key-latched tvs-key-muted' : 'tvs-key'}
      >
        <span className="tvs-key-pip" aria-hidden="true" />
        <VolumeSpeakerIcon tier={tier} />
      </button>

      <div className="tvs-meter-col">
        <div
          ref={trackRef}
          role="slider"
          tabIndex={0}
          aria-label={labels.sliderAria}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={effectiveVol}
          aria-valuetext={`${effectiveVol}%, ${decibelsText}`}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onWheel={onWheel}
          onKeyDown={onKeyDown}
          className="tvs-well"
        >
          {bars.map((bar) => (
            <span
              key={bar.id}
              style={{ height: `${bar.heightPct}%` }}
              className={bar.active ? `tvs-bar ${BAR_TONE_CLASS[bar.tone]}` : 'tvs-bar'}
            />
          ))}
        </div>

        <div className="tvs-scale" aria-hidden="true">
          {DB_SCALE_MARKS.map((mark) => (
            <span
              key={mark.id}
              style={{ left: `${mark.pct}%` }}
              className={
                mark.align === 'center'
                  ? 'tvs-tick tvs-tick-center'
                  : mark.align === 'end'
                    ? 'tvs-tick tvs-tick-end'
                    : 'tvs-tick'
              }
            >
              {mark.label}
            </span>
          ))}
        </div>
      </div>

      <button
        type="button"
        aria-pressed={effectiveVol === 100}
        aria-label={labels.maxButton}
        onClick={() => onUpdateVolume(100)}
        className={effectiveVol === 100 ? 'tvs-key tvs-key-latched tvs-key-peak' : 'tvs-key'}
      >
        <span className="tvs-key-pip" aria-hidden="true" />
        <VolumeSpeakerIcon tier="peak" />
      </button>
    </div>
  )
}
