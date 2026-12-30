'use client'

/**
 * Tactile Switch Studio — Four distinct physical ON/OFF switches (Braun slide,
 * Hi-Fi I/O rocker, Day/Night theme switch, and Safety Breaker) with Web Audio clicks.
 */
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { playTactileClick } from '@/lib/luva/tactile-click'
import {
  BraunSlideSwitch,
  DayNightSwitch,
  SafetyBreakerSwitch,
  StudioRockerSwitch,
} from './tactile-switch'

export interface TactileControlsLabels {
  stageLabel: string
  switchHeading: string
  braunTitle: string
  switchOn: string
  switchOff: string
  rockerTitle: string
  rockerOn: string
  rockerOff: string
  themeTitle: string
  themeNight: string
  themeDay: string
  breakerTitle: string
  breakerOn: string
  breakerOff: string
  soundOn: string
  soundOff: string
  hint: string
}

const DEFAULT_LABELS: TactileControlsLabels = {
  stageLabel: 'Specimen tray of four tactile mechanical toggle switches',
  switchHeading: 'TACTILE SWITCHES · 4 VARIANTS',
  braunTitle: 'Braun Slide',
  switchOn: 'Active · ON',
  switchOff: 'Standby · OFF',
  rockerTitle: 'Hi-Fi Rocker I/O',
  rockerOn: 'Powered · I',
  rockerOff: 'Cutoff · O',
  themeTitle: 'Day / Night Sky',
  themeNight: 'Night mode',
  themeDay: 'Day mode',
  breakerTitle: 'Safety Breaker',
  breakerOn: 'Armed · ON',
  breakerOff: 'Safe · OFF',
  soundOn: 'Click: On',
  soundOff: 'Click: Off',
  hint: 'Toggle each switch or press Space to feel the mechanical spring click',
}

function SwitchCell({
  index,
  title,
  status,
  active,
  accent,
  light,
  children,
}: {
  index: string
  title: string
  status: string
  active: boolean
  accent: string
  light: boolean
  children: ReactNode
}) {
  return (
    <div
      className={`flex flex-col justify-between gap-4 rounded-2xl border p-4 transition-colors duration-200 ${
        light ? 'border-black/10 bg-[#faf9f5]' : 'border-white/8 bg-[#181a22]'
      }`}
    >
      <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
        <span className={light ? 'text-[#736e65]' : 'text-[#727789]'}>{index}</span>
        <span
          className={`flex items-center gap-1.5 ${light ? 'text-[#524e47]' : 'text-[#a9afc0]'}`}
        >
          <span
            aria-hidden="true"
            className={`size-1.5 rounded-full transition-colors duration-200 ${active ? accent : light ? 'bg-black/20' : 'bg-[#464a59]'}`}
          />
          {status}
        </span>
      </div>
      <div className="flex items-center justify-between gap-3">
        <span className={`text-xs font-semibold ${light ? 'text-[#181714]' : 'text-white'}`}>
          {title}
        </span>
        {children}
      </div>
    </div>
  )
}

export function TactileControls({
  switchBounce = 16,
  autoplayTick,
  theme = 'dark',
  bare = false,
  labels,
}: {
  switchBounce?: number
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  labels?: Partial<TactileControlsLabels>
}) {
  const m: TactileControlsLabels = { ...DEFAULT_LABELS, ...labels }
  const light = theme === 'light'
  const [braunOn, setBraunOn] = useState(true)
  const [rockerOn, setRockerOn] = useState(true)
  const [nightOn, setNightOn] = useState(true)
  const [breakerOn, setBreakerOn] = useState(false)
  const [soundOn, setSoundOn] = useState(true)
  const audioRef = useRef<AudioContext | null>(null)

  const flip = (current: boolean, setter: (v: boolean) => void, latch?: boolean) => {
    const next = !current
    setter(next)
    if (soundOn) playTactileClick(audioRef, latch && next ? 'latch' : next ? 'on' : 'off')
  }

  useEffect(() => {
    if (!autoplayTick) return
    const slot = (autoplayTick - 1) % 4
    if (slot === 0) setBraunOn((v) => !v)
    else if (slot === 1) setRockerOn((v) => !v)
    else if (slot === 2) setNightOn((v) => !v)
    else setBreakerOn((v) => !v)
  }, [autoplayTick])

  return (
    <section
      aria-label={m.stageLabel}
      className={
        bare
          ? 'flex w-full select-none flex-col gap-4'
          : `flex w-full select-none flex-col gap-4 rounded-[22px] border px-3.5 py-5 transition-colors duration-200 sm:px-6 sm:py-6 ${
              light
                ? 'border-black/12 bg-[#ebe8e0] text-[#181714] shadow-[0_18px_42px_rgba(0,0,0,0.08)]'
                : 'border-white/10 bg-[#121319] text-[#f4f4f6] shadow-[0_20px_48px_rgba(0,0,0,0.45)]'
            }`
      }
    >
      {!bare ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p
            className={`font-mono text-[10.5px] tracking-[0.14em] ${light ? 'text-[#666159]' : 'text-[#83889a]'}`}
          >
            {m.switchHeading}
          </p>
          <button
            type="button"
            aria-pressed={soundOn}
            onClick={() => setSoundOn((s) => !s)}
            className={`cursor-pointer whitespace-nowrap rounded-full border px-2.5 py-1 font-mono text-[11px] transition-colors ${
              light
                ? 'border-black/14 bg-black/[0.04] text-[#45413b] hover:bg-black/[0.08]'
                : 'border-white/14 bg-white/[0.04] text-[#b4b8c6] hover:bg-white/[0.1] hover:text-white'
            }`}
          >
            {soundOn ? m.soundOn : m.soundOff}
          </button>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <SwitchCell
          index="01"
          title={m.braunTitle}
          status={braunOn ? m.switchOn : m.switchOff}
          active={braunOn}
          accent="bg-emerald-500"
          light={light}
        >
          <BraunSlideSwitch
            checked={braunOn}
            label={m.braunTitle}
            bounce={switchBounce}
            onToggle={() => flip(braunOn, setBraunOn)}
          />
        </SwitchCell>

        <SwitchCell
          index="02"
          title={m.rockerTitle}
          status={rockerOn ? m.rockerOn : m.rockerOff}
          active={rockerOn}
          accent="bg-amber-500"
          light={light}
        >
          <StudioRockerSwitch
            checked={rockerOn}
            label={m.rockerTitle}
            bounce={switchBounce}
            onToggle={() => flip(rockerOn, setRockerOn)}
          />
        </SwitchCell>

        <SwitchCell
          index="03"
          title={m.themeTitle}
          status={nightOn ? m.themeNight : m.themeDay}
          active={nightOn}
          accent="bg-indigo-400"
          light={light}
        >
          <DayNightSwitch
            checked={nightOn}
            label={m.themeTitle}
            bounce={switchBounce}
            onToggle={() => flip(nightOn, setNightOn)}
          />
        </SwitchCell>

        <SwitchCell
          index="04"
          title={m.breakerTitle}
          status={breakerOn ? m.breakerOn : m.breakerOff}
          active={breakerOn}
          accent="bg-rose-500"
          light={light}
        >
          <SafetyBreakerSwitch
            checked={breakerOn}
            label={m.breakerTitle}
            bounce={switchBounce}
            onToggle={() => flip(breakerOn, setBreakerOn, true)}
          />
        </SwitchCell>
      </div>

      {!bare ? (
        <p
          className={`text-center font-mono text-[11px] ${light ? 'text-[#6a655d]' : 'text-[#7c8192]'}`}
        >
          {m.hint}
        </p>
      ) : null}
    </section>
  )
}
