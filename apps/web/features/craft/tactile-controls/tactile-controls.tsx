'use client'

/**
 * Tactile Switch Studio — Four distinct physical ON/OFF switches (Braun slide,
 * Hi-Fi I/O rocker, Day/Night theme switch, and Safety Breaker) with Web Audio clicks.
 */
import { type ReactNode, useRef, useState } from 'react'
import { useMessages } from '../../../i18n/client'
import { playTactileClick } from './tactile-click'
import {
  BraunSlideSwitch,
  DayNightSwitch,
  SafetyBreakerSwitch,
  StudioRockerSwitch,
} from './tactile-switch'

function SwitchCell({
  index,
  title,
  status,
  active,
  accent,
  children,
}: {
  index: string
  title: string
  status: string
  active: boolean
  accent: string
  children: ReactNode
}) {
  return (
    <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/8 bg-[#181a22] p-4">
      <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
        <span className="text-[#727789]">{index}</span>
        <span className="flex items-center gap-1.5 text-[#a9afc0]">
          <span
            aria-hidden="true"
            className={`size-1.5 rounded-full transition-colors duration-200 ${active ? accent : 'bg-[#464a59]'}`}
          />
          {status}
        </span>
      </div>
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold text-white">{title}</span>
        {children}
      </div>
    </div>
  )
}

export function TactileControls({ switchBounce = 16 }: { switchBounce?: number }) {
  const m = useMessages().craft.tactile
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

  return (
    <section
      aria-label={m.stageLabel}
      className="flex w-full select-none flex-col gap-4 rounded-[22px] border border-white/10 bg-[#121319] px-3.5 py-5 text-[#f4f4f6] shadow-[0_20px_48px_rgba(0,0,0,0.45)] sm:px-6 sm:py-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[10.5px] tracking-[0.14em] text-[#83889a]">
          {m.switchHeading}
        </p>
        <button
          type="button"
          aria-pressed={soundOn}
          onClick={() => setSoundOn((s) => !s)}
          className="cursor-pointer whitespace-nowrap rounded-full border border-white/14 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-[#b4b8c6] transition-colors hover:bg-white/[0.1] hover:text-white"
        >
          {soundOn ? m.soundOn : m.soundOff}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <SwitchCell
          index="01"
          title={m.braunTitle}
          status={braunOn ? m.switchOn : m.switchOff}
          active={braunOn}
          accent="bg-emerald-400"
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
          accent="bg-amber-400"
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
          accent="bg-indigo-300"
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
          accent="bg-rose-400"
        >
          <SafetyBreakerSwitch
            checked={breakerOn}
            label={m.breakerTitle}
            bounce={switchBounce}
            onToggle={() => flip(breakerOn, setBreakerOn, true)}
          />
        </SwitchCell>
      </div>

      <p className="text-center font-mono text-[11px] text-[#7c8192]">{m.hint}</p>
    </section>
  )
}
