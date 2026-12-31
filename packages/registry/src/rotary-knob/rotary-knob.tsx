'use client'

/**
 * Rotary Detent Knob — Naked sculptural bead-blasted anodized dial
 * floating above a calibrated radial halo with a single vermilion index bar.
 */
import { useEffect, useRef, useState } from 'react'
import './rotary-knob.css'
import './rotary-knob-light.css'
import { RotaryKnobDial } from './rotary-knob-dial'
import { DEFAULT_ROTARY_LABELS, type RotaryKnobLabels } from './rotary-knob-labels'
import {
  formatChannelReadout,
  type KnobChannel,
  playDetentAudio,
  snapToDetent,
  splitReadoutParts,
} from './rotary-knob-math'
import { useRotarySpring } from './use-rotary-spring'

const AUTOPLAY_STOPS = [0.25, 0.75, 0.5, 0.92, 0.33] as const

export interface RotaryDetentKnobProps {
  detents?: number
  stiffness?: number
  knobSpring?: number
  channel?: KnobChannel
  defaultChannel?: KnobChannel
  value?: number
  defaultValue?: number
  onChange?: (value: number, channel: string) => void
  label?: string
  formatValue?: (norm: number) => string
  disabled?: boolean
  sound?: boolean
  autoplayPreset?: number | null
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  className?: string
  labels?: Partial<RotaryKnobLabels>
}

export function RotaryDetentKnob({
  detents = 24,
  stiffness,
  knobSpring = 16,
  channel,
  defaultChannel = 'gain',
  value,
  defaultValue = 0.67,
  onChange,
  label,
  formatValue,
  disabled = false,
  sound = true,
  autoplayPreset,
  autoplayTick,
  theme = 'dark',
  bare = false,
  className,
  labels,
}: RotaryDetentKnobProps) {
  const m: RotaryKnobLabels = { ...DEFAULT_ROTARY_LABELS, ...labels }
  const isControlled = value !== undefined
  const activeChannel = channel ?? defaultChannel
  const effectiveStiffness = stiffness ?? knobSpring
  const derivedPreset =
    autoplayTick && autoplayTick > 0
      ? (AUTOPLAY_STOPS[(autoplayTick - 1) % AUTOPLAY_STOPS.length] ?? 0.5)
      : autoplayPreset

  const [innerNorm, setInnerNorm] = useState(defaultValue)
  const rawNorm = isControlled ? Math.max(0, Math.min(1, value)) : innerNorm
  const snapped = snapToDetent(rawNorm, detents)
  const { displayAngle, setTarget } = useRotarySpring(snapped.angleDeg, effectiveStiffness)

  const audioRef = useRef<AudioContext | null>(null)
  const lastStepRef = useRef(snapped.step)
  const lastPresetKeyRef = useRef<string | null>(null)

  const presetKey =
    derivedPreset !== undefined && derivedPreset !== null
      ? `${autoplayTick ?? 'p'}:${derivedPreset}`
      : null

  useEffect(() => {
    if (
      isControlled ||
      disabled ||
      derivedPreset === undefined ||
      derivedPreset === null ||
      presetKey === null ||
      presetKey === lastPresetKeyRef.current
    ) {
      return
    }
    lastPresetKeyRef.current = presetKey
    const next = snapToDetent(derivedPreset, detents)
    setInnerNorm(next.norm)
    lastStepRef.current = next.step
  }, [isControlled, disabled, derivedPreset, presetKey, detents])

  const applyNorm = (nextNorm: number) => {
    if (disabled) return
    const next = snapToDetent(nextNorm, detents)
    const stepChanged = next.step !== lastStepRef.current
    lastStepRef.current = next.step
    if (!isControlled) setInnerNorm(next.norm)
    if (stepChanged || Math.abs(next.norm - snapped.norm) > 0.0001) {
      onChange?.(next.norm, activeChannel)
    }
    setTarget(next.angleDeg)
    if (sound && stepChanged) {
      const isEndStop = next.step === 0 || next.step === Math.round(Math.max(4, detents))
      playDetentAudio(audioRef, next.step, detents, isEndStop)
    }
  }

  const readout = formatValue
    ? formatValue(snapped.norm)
    : formatChannelReadout(activeChannel, snapped.norm)
  const { value: displayVal, unit } = splitReadoutParts(readout)
  const channelTitle =
    activeChannel === 'filter' ? m.chFilter : activeChannel === 'tempo' ? m.chTempo : m.chGain
  const rootClass = className ? `rka-root ${className}` : 'rka-root'

  return (
    <section
      aria-label={m.stageLabel}
      data-theme={theme}
      data-bare={bare ? 'true' : 'false'}
      data-disabled={disabled ? 'true' : 'false'}
      className={rootClass}
    >
      <RotaryKnobDial
        angleDeg={displayAngle}
        norm={snapped.norm}
        detents={detents}
        label={label ?? m.dialLabel}
        valueText={readout}
        disabled={disabled}
        onChangeNorm={applyNorm}
      />
      <div className="rka-readout-block">
        <p className="rka-param-label">{label ?? channelTitle}</p>
        <p data-knob-readout="" className="rka-readout">
          <span className="rka-readout-val">{displayVal}</span>
          {unit ? <span className="rka-readout-unit">{unit}</span> : null}
        </p>
      </div>
    </section>
  )
}
