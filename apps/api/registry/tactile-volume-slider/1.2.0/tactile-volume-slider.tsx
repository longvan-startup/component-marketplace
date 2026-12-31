'use client'

/**
 * Tactile Volume Slider — Matte warm-silver aluminum studio monitor attenuator
 * with recessed charcoal dB LED ladder, elastic edge stretch, and machined keys.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { playTactileClick } from '@/lib/luva/tactile-click'
import { useToneMonitor } from './use-tone-monitor'
import { DEFAULT_VOLUME_LABELS, type TactileVolumeLabels } from './volume-labels'
import {
  buildVolumeBars,
  clampVolume,
  resolveVolumeTier,
  VOLUME_PRESETS,
  volumeToDecibels,
} from './volume-math'
import { VolumeMeterDeck } from './volume-meter-deck'
import { ToneWaveIcon } from './volume-speaker-icon'
import './tactile-volume-slider.css'
import './tactile-volume-keys.css'
import './tactile-volume-meter.css'

const AUTOPLAY_STEPS = [28, 66, 84, 94, 48] as const

export interface TactileVolumeSliderProps {
  value?: number
  defaultValue?: number
  barCount?: number
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  labels?: Partial<TactileVolumeLabels>
  onChange?: (volume: number) => void
  onMuteChange?: (muted: boolean) => void
}

export function TactileVolumeSlider({
  value,
  defaultValue = 64,
  barCount = 24,
  autoplayTick,
  theme = 'light',
  bare = false,
  labels,
  onChange,
  onMuteChange,
}: TactileVolumeSliderProps) {
  const m: TactileVolumeLabels = { ...DEFAULT_VOLUME_LABELS, ...labels }
  const isControlled = value !== undefined

  const [internalVolume, setInternalVolume] = useState(() => clampVolume(defaultValue))
  const [muted, setMuted] = useState(false)

  const volume = isControlled ? clampVolume(value) : internalVolume
  const lastNonZeroRef = useRef(clampVolume(defaultValue) || 40)
  const lastBucketRef = useRef(Math.floor(volume / 10))
  const clickAudioRef = useRef<AudioContext | null>(null)

  const { monitorOn, toggleMonitor } = useToneMonitor(volume, muted)

  useEffect(() => {
    if (isControlled) return
    const clamped = clampVolume(defaultValue)
    setInternalVolume(clamped)
    if (clamped > 0) lastNonZeroRef.current = clamped
  }, [defaultValue, isControlled])

  useEffect(() => {
    if (!autoplayTick || isControlled) return
    const next = AUTOPLAY_STEPS[autoplayTick % AUTOPLAY_STEPS.length] ?? 64
    setMuted(false)
    setInternalVolume(next)
    lastNonZeroRef.current = next
  }, [autoplayTick, isControlled])

  const updateVolume = (raw: number) => {
    const next = clampVolume(raw)
    if (next > 0) lastNonZeroRef.current = next
    const nextMuted = next === 0
    if (nextMuted !== muted) {
      setMuted(nextMuted)
      onMuteChange?.(nextMuted)
    }
    if (!isControlled) setInternalVolume(next)
    onChange?.(next)

    const bucket = Math.floor(next / 10)
    if (bucket !== lastBucketRef.current) {
      lastBucketRef.current = bucket
      playTactileClick(clickAudioRef, next > 85 ? 'latch' : 'on')
    }
  }

  const toggleMute = () => {
    const nextMuted = !muted
    setMuted(nextMuted)
    if (!nextMuted && volume === 0) {
      const restored = lastNonZeroRef.current || 40
      if (!isControlled) setInternalVolume(restored)
      onChange?.(restored)
    }
    playTactileClick(clickAudioRef, nextMuted ? 'off' : 'on')
    onMuteChange?.(nextMuted)
  }

  const tier = resolveVolumeTier(volume, muted)
  const effectiveVol = muted ? 0 : volume
  const decibelsText = muted ? m.mutedBadge : volumeToDecibels(volume, muted)
  const bars = useMemo(() => buildVolumeBars(volume, muted, barCount), [barCount, muted, volume])

  const statusToneClass =
    tier === 'peak' || tier === 'muted'
      ? 'tvs-status-danger'
      : tier === 'high'
        ? 'tvs-status-warn'
        : ''

  return (
    <section
      aria-label={m.stageLabel}
      data-theme={theme}
      className={bare ? 'tvs-root tvs-bare' : 'tvs-root'}
    >
      <div className="tvs-header">
        <div className="tvs-readout">
          <p className="tvs-value">
            {effectiveVol}
            <span className="tvs-unit">%</span>
          </p>
          <span className={`tvs-status ${statusToneClass}`}>
            <span className={`tvs-dot tvs-dot-${tier}`} aria-hidden="true" />
            <span>{decibelsText}</span>
          </span>
        </div>

        <div className="tvs-controls">
          <div className="tvs-preset-rail">
            {VOLUME_PRESETS.map((preset) => {
              const active = effectiveVol === preset
              return (
                <button
                  key={preset}
                  type="button"
                  aria-pressed={active}
                  aria-label={m.presetAria.replace('{value}', String(preset))}
                  onClick={() => updateVolume(preset)}
                  className={active ? 'tvs-preset tvs-preset-active' : 'tvs-preset'}
                >
                  {preset}
                </button>
              )
            })}
          </div>
          <button
            type="button"
            aria-pressed={monitorOn}
            aria-label={monitorOn ? m.monitorOn : m.monitorOff}
            title={monitorOn ? m.monitorOn : m.monitorOff}
            onClick={toggleMonitor}
            className="tvs-tone-btn"
          >
            <span className="tvs-tone-pip" aria-hidden="true" />
            <ToneWaveIcon />
          </button>
        </div>
      </div>

      <VolumeMeterDeck
        effectiveVol={effectiveVol}
        volume={volume}
        muted={muted}
        tier={tier}
        bars={bars}
        decibelsText={decibelsText}
        labels={m}
        onUpdateVolume={updateVolume}
        onToggleMute={toggleMute}
      />
    </section>
  )
}
