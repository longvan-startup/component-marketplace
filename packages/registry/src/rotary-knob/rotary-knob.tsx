'use client'

/**
 * Rotary Detent Knob — Machined anodized aluminum preamp attenuator dial
 * with knurled outer ring, radial tick scale, vermilion needle, and 3 channel memory keys.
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
} from './rotary-knob-math'
import { RotaryReadoutPanel } from './rotary-knob-panel'
import { useRotarySpring } from './use-rotary-spring'

const INITIAL_VALUES: Record<KnobChannel, number> = {
  gain: 0.67,
  filter: 0.54,
  tempo: 0.5,
}

const AUTOPLAY_STOPS = [0.25, 0.75, 0.5, 0.92, 0.33] as const

export interface RotaryDetentKnobProps {
  detents?: number
  stiffness?: number
  knobSpring?: number
  defaultChannel?: KnobChannel
  value?: number
  onChange?: (value: number, channel: string) => void
  autoplayPreset?: number | null
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  labels?: Partial<RotaryKnobLabels>
}

export function RotaryDetentKnob({
  detents = 24,
  stiffness,
  knobSpring = 16,
  defaultChannel = 'gain',
  value,
  onChange,
  autoplayPreset,
  autoplayTick,
  theme = 'dark',
  bare = false,
  labels,
}: RotaryDetentKnobProps) {
  const m: RotaryKnobLabels = { ...DEFAULT_ROTARY_LABELS, ...labels }
  const isControlled = value !== undefined
  const effectiveStiffness = stiffness ?? knobSpring
  const derivedPreset =
    autoplayTick && autoplayTick > 0
      ? (AUTOPLAY_STOPS[(autoplayTick - 1) % AUTOPLAY_STOPS.length] ?? 0.5)
      : autoplayPreset

  const [channel, setChannel] = useState<KnobChannel>(defaultChannel)
  const [values, setValues] = useState<Record<KnobChannel, number>>(INITIAL_VALUES)

  const rawNorm = isControlled ? Math.max(0, Math.min(1, value)) : values[channel]
  const snapped = snapToDetent(rawNorm, detents)
  const { displayAngle, setTarget } = useRotarySpring(snapped.angleDeg, effectiveStiffness)

  const audioRef = useRef<AudioContext | null>(null)
  const lastStepRef = useRef(snapped.step)
  const channelRef = useRef(channel)
  channelRef.current = channel
  const lastPresetKeyRef = useRef<string | null>(null)

  const presetKey =
    derivedPreset !== undefined && derivedPreset !== null
      ? `${autoplayTick ?? 'p'}:${derivedPreset}`
      : null

  useEffect(() => {
    if (
      isControlled ||
      derivedPreset === undefined ||
      derivedPreset === null ||
      presetKey === null ||
      presetKey === lastPresetKeyRef.current
    ) {
      return
    }
    lastPresetKeyRef.current = presetKey
    const next = snapToDetent(derivedPreset, detents)
    setValues((prev) => ({ ...prev, [channelRef.current]: next.norm }))
    lastStepRef.current = next.step
  }, [isControlled, derivedPreset, presetKey, detents])

  const applyNorm = (nextNorm: number, playSound: boolean) => {
    const next = snapToDetent(nextNorm, detents)
    const stepChanged = next.step !== lastStepRef.current
    lastStepRef.current = next.step
    if (!isControlled) {
      setValues((prev) => ({ ...prev, [channel]: next.norm }))
    }
    if (stepChanged || Math.abs(next.norm - snapped.norm) > 0.0001) {
      onChange?.(next.norm, channel)
    }
    setTarget(next.angleDeg)
    if (playSound && stepChanged) {
      const isEndStop = next.step === 0 || next.step === Math.round(Math.max(4, detents))
      playDetentAudio(audioRef, next.step, detents, isEndStop)
    }
  }

  const switchChannel = (nextChannel: KnobChannel) => {
    if (nextChannel === channel) return
    setChannel(nextChannel)
    const targetNorm = isControlled ? rawNorm : values[nextChannel]
    const next = snapToDetent(targetNorm, detents)
    lastStepRef.current = next.step
    if (!isControlled) {
      onChange?.(next.norm, nextChannel)
    }
  }

  const readout = formatChannelReadout(channel, snapped.norm)
  const displayValues: Record<KnobChannel, number> = isControlled
    ? { ...values, [channel]: snapped.norm }
    : values
  const channels = [
    { id: 'gain' as const, label: m.chGain },
    { id: 'filter' as const, label: m.chFilter },
    { id: 'tempo' as const, label: m.chTempo },
  ]

  return (
    <section aria-label={m.stageLabel} data-theme={theme} className="rka-root">
      <div className="rka-chassis" data-bare={bare ? 'true' : 'false'}>
        {!bare ? (
          <>
            <span className="rka-screw rka-screw-tl" aria-hidden="true" />
            <span className="rka-screw rka-screw-tr" aria-hidden="true" />
            <span className="rka-screw rka-screw-bl" aria-hidden="true" />
            <span className="rka-screw rka-screw-br" aria-hidden="true" />
          </>
        ) : null}

        <RotaryKnobDial
          angleDeg={displayAngle}
          norm={snapped.norm}
          detents={detents}
          label={m.dialLabel}
          valueText={readout}
          onChangeNorm={(n) => applyNorm(n, true)}
        />

        <span className="rka-seam" aria-hidden="true" />

        <RotaryReadoutPanel
          channel={channel}
          channelValues={displayValues}
          channels={channels}
          step={snapped.step}
          detents={detents}
          norm={snapped.norm}
          readout={readout}
          stepLabel={m.stepLabel}
          stopsLabel={m.stopsLabel}
          memoryLabel={m.memoryLabel}
          onSnap={(stop) => applyNorm(stop, true)}
          onSelectChannel={switchChannel}
        />
      </div>
    </section>
  )
}
