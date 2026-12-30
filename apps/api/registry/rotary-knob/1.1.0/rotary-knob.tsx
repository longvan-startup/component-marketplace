'use client'

/**
 * Rotary Detent Knob — Hi-fi studio rotary encoder with discrete mechanical
 * detents, damped spring needle settle, multi-channel memory, and Web Audio ticks.
 */
import { useEffect, useRef, useState } from 'react'
import { createFrameLoop, prefersReducedMotion } from '@/lib/luva/frame-loop'
import { RotaryKnobDial } from './rotary-knob-dial'
import { DEFAULT_ROTARY_LABELS, type RotaryKnobLabels } from './rotary-knob-labels'
import {
  formatChannelReadout,
  type KnobChannel,
  playDetentAudio,
  snapToDetent,
} from './rotary-knob-math'
import { RotaryReadoutPanel } from './rotary-knob-panel'

const INITIAL_VALUES: Record<KnobChannel, number> = {
  gain: 0.67,
  filter: 0.54,
  tempo: 0.5,
}

const AUTOPLAY_STOPS = [0.25, 0.75, 0.5, 0.92, 0.33] as const

export function RotaryDetentKnob({
  detents = 24,
  stiffness,
  knobSpring = 16,
  defaultChannel = 'gain',
  autoplayPreset,
  autoplayTick,
  theme = 'dark',
  bare = false,
  labels,
}: {
  detents?: number
  stiffness?: number
  knobSpring?: number
  defaultChannel?: KnobChannel
  autoplayPreset?: number | null
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  labels?: Partial<RotaryKnobLabels>
}) {
  const m: RotaryKnobLabels = { ...DEFAULT_ROTARY_LABELS, ...labels }
  const isLight = theme === 'light'
  const effectiveStiffness = stiffness ?? knobSpring
  const derivedPreset =
    autoplayTick && autoplayTick > 0
      ? (AUTOPLAY_STOPS[(autoplayTick - 1) % AUTOPLAY_STOPS.length] ?? 0.5)
      : autoplayPreset

  const [channel, setChannel] = useState<KnobChannel>(defaultChannel)
  const [values, setValues] = useState<Record<KnobChannel, number>>(INITIAL_VALUES)
  const [soundOn, setSoundOn] = useState(true)
  const initialSnap = snapToDetent(INITIAL_VALUES[defaultChannel], detents)
  const [displayAngle, setDisplayAngle] = useState(initialSnap.angleDeg)

  const audioRef = useRef<AudioContext | null>(null)
  const soundRef = useRef(soundOn)
  soundRef.current = soundOn
  const lastStepRef = useRef(initialSnap.step)
  const springRef = useRef({ angle: initialSnap.angleDeg, target: initialSnap.angleDeg, vel: 0 })
  const stiffRef = useRef(effectiveStiffness)
  stiffRef.current = effectiveStiffness
  const loopRef = useRef<{ wake: () => void; sleep: () => void } | null>(null)

  const currentNorm = values[channel]
  const snapped = snapToDetent(currentNorm, detents)

  useEffect(() => {
    const loop = createFrameLoop((dt) => {
      const s = springRef.current
      const clamped = Math.min(dt, 0.05)
      const k = Math.max(6, stiffRef.current) * 18
      const d = Math.sqrt(k) * 1.55
      const acc = (s.target - s.angle) * k - s.vel * d
      s.vel += acc * clamped
      s.angle += s.vel * clamped
      if (Math.abs(s.target - s.angle) < 0.08 && Math.abs(s.vel) < 0.2) {
        s.angle = s.target
        s.vel = 0
        setDisplayAngle(s.target)
        loop.sleep()
        return
      }
      setDisplayAngle(s.angle)
    })
    loopRef.current = loop
    return () => loop.sleep()
  }, [])

  const applyNorm = (nextNorm: number, playSound: boolean) => {
    const next = snapToDetent(nextNorm, detents)
    setValues((prev) => ({ ...prev, [channel]: next.norm }))
    springRef.current.target = next.angleDeg
    if (prefersReducedMotion()) {
      springRef.current.angle = next.angleDeg
      setDisplayAngle(next.angleDeg)
    } else {
      loopRef.current?.wake()
    }
    if (playSound && next.step !== lastStepRef.current) {
      const isEndStop = next.step === 0 || next.step === Math.round(detents)
      if (soundRef.current) playDetentAudio(audioRef, next.step, detents, isEndStop)
    }
    lastStepRef.current = next.step
  }

  const switchChannel = (nextChannel: KnobChannel) => {
    setChannel(nextChannel)
    const next = snapToDetent(values[nextChannel], detents)
    lastStepRef.current = next.step
    springRef.current.target = next.angleDeg
    if (prefersReducedMotion()) {
      springRef.current.angle = next.angleDeg
      setDisplayAngle(next.angleDeg)
    } else {
      loopRef.current?.wake()
    }
  }

  useEffect(() => {
    if (derivedPreset === undefined || derivedPreset === null) return
    const next = snapToDetent(derivedPreset, detents)
    setValues((prev) => ({ ...prev, [channel]: next.norm }))
    lastStepRef.current = next.step
    springRef.current.target = next.angleDeg
    loopRef.current?.wake()
  }, [derivedPreset, channel, detents])

  const readout = formatChannelReadout(channel, snapped.norm)

  const pill = (active: boolean) =>
    `cursor-pointer whitespace-nowrap rounded-full border px-2.5 py-1 font-mono text-[11px] font-medium transition-colors ${
      active
        ? isLight
          ? 'border-amber-500 bg-amber-500 text-white'
          : 'border-amber-400/75 bg-amber-400 text-[#111216]'
        : isLight
          ? 'border-black/12 bg-black/[0.04] text-[#525663] hover:bg-black/[0.08] hover:text-[#18181b]'
          : 'border-white/14 bg-white/[0.04] text-[#b4b9c8] hover:bg-white/[0.1] hover:text-white'
    }`

  return (
    <section
      aria-label={m.stageLabel}
      className={
        bare
          ? 'flex w-full select-none flex-col gap-5'
          : `flex w-full select-none flex-col gap-5 rounded-[22px] border px-3.5 py-5 transition-colors duration-200 sm:px-6 sm:py-6 ${
              isLight
                ? 'border-black/10 bg-[#f6f5f0] text-[#18181b] shadow-[0_20px_48px_rgba(24,24,27,0.1)]'
                : 'border-white/10 bg-[#121319] text-[#f4f4f6] shadow-[0_20px_48px_rgba(0,0,0,0.48)]'
            }`
      }
    >
      {!bare ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p
            className={`font-mono text-[10.5px] tracking-[0.14em] ${
              isLight ? 'text-[#6c707e]' : 'text-[#848a9c]'
            }`}
          >
            {m.heading}
          </p>
          <button
            type="button"
            aria-pressed={soundOn}
            onClick={() => setSoundOn((s) => !s)}
            className={pill(false)}
          >
            {soundOn ? m.soundOn : m.soundOff}
          </button>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {(
          [
            ['gain', m.chGain],
            ['filter', m.chFilter],
            ['tempo', m.chTempo],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            data-knob-channel={id}
            onClick={() => switchChannel(id)}
            className={pill(channel === id)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="flex flex-col items-center justify-center gap-5 sm:flex-row sm:gap-8">
        <RotaryKnobDial
          angleDeg={displayAngle}
          norm={snapped.norm}
          detents={detents}
          theme={theme}
          label={m.dialLabel}
          valueText={readout}
          onChangeNorm={(n) => applyNorm(n, true)}
        />

        <RotaryReadoutPanel
          step={snapped.step}
          detents={detents}
          norm={snapped.norm}
          theme={theme}
          readout={readout}
          stepLabel={m.stepLabel}
          onSnap={(stop) => applyNorm(stop, true)}
        />
      </div>

      {!bare ? (
        <p
          className={`text-center font-mono text-[11px] ${
            isLight ? 'text-[#6c707e]' : 'text-[#7c8192]'
          }`}
        >
          {m.hint}
        </p>
      ) : null}
    </section>
  )
}
