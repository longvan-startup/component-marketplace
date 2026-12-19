'use client'

/**
 * Sculpted Button Studio — Six tactile production button specimens inside a
 * switchable Obsidian / Paper tray with optional micro-switch audio feedback.
 */
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { useMessages } from '../../../i18n/client'
import { useRuntimeTheme } from '../../demo/runtime-theme'
import { playTactileClick } from '../tactile-controls/tactile-click'
import {
  type ButtonFinish,
  CncKeyButton,
  MagneticButton,
  SpecularBorderButton,
} from './sculpted-button-items'
import { AsyncMorphButton, OriginInkButton, ShutterRollButton } from './sculpted-button-motion'

function SpecimenCell({
  index,
  caption,
  dark,
  children,
}: {
  index: string
  caption: string
  dark: boolean
  children: ReactNode
}) {
  return (
    <div
      className={`flex flex-col justify-between gap-3 rounded-2xl border p-3.5 ${
        dark ? 'border-white/8 bg-[#161820]' : 'border-black/10 bg-[#f4f2ec]'
      }`}
    >
      <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
        <span className={dark ? 'text-[#73788a]' : 'text-[#78746a]'}>{index}</span>
        <span className={`truncate ${dark ? 'text-[#9aa0b2]' : 'text-[#5b584f]'}`}>{caption}</span>
      </div>
      {children}
    </div>
  )
}

export function SculptedButtons({
  magnetic = 10,
  travel = 4,
}: {
  magnetic?: number
  travel?: number
}) {
  const m = useMessages().craft.buttons
  const runtimeTheme = useRuntimeTheme()
  const [finish, setFinish] = useState<ButtonFinish>(runtimeTheme)
  const [soundOn, setSoundOn] = useState(true)
  const audioRef = useRef<AudioContext | null>(null)
  useEffect(() => {
    setFinish(runtimeTheme)
  }, [runtimeTheme])
  const dark = finish === 'dark'

  const clickSfx = (kind: 'on' | 'latch' = 'on') => {
    if (soundOn) playTactileClick(audioRef, kind)
  }

  const pill = (active: boolean) =>
    `cursor-pointer whitespace-nowrap rounded-full border px-2.5 py-1 font-mono text-[11px] font-medium transition-colors ${
      active
        ? dark
          ? 'border-white bg-white text-[#101116]'
          : 'border-[#161513] bg-[#161513] text-[#faf9f5]'
        : dark
          ? 'border-white/14 bg-white/[0.04] text-[#b4b9c8] hover:bg-white/[0.1]'
          : 'border-black/14 bg-black/[0.04] text-[#4b4842] hover:bg-black/[0.08]'
    }`

  return (
    <section
      aria-label={m.stageLabel}
      className={`flex w-full select-none flex-col gap-4 rounded-[22px] border px-3.5 py-5 shadow-[0_20px_48px_rgba(0,0,0,0.42)] transition-colors duration-250 sm:px-6 sm:py-6 ${
        dark
          ? 'border-white/10 bg-[#101117] text-[#f4f4f6]'
          : 'border-black/12 bg-[#ebe8e0] text-[#161513]'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p
          className={`font-mono text-[10.5px] tracking-[0.14em] ${dark ? 'text-[#848a9c]' : 'text-[#6c6860]'}`}
        >
          {m.heading}
        </p>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            data-btn-finish="dark"
            onClick={() => setFinish('dark')}
            className={pill(dark)}
          >
            {m.finishDark}
          </button>
          <button
            type="button"
            data-btn-finish="light"
            onClick={() => setFinish('light')}
            className={pill(!dark)}
          >
            {m.finishLight}
          </button>
          <button
            type="button"
            aria-pressed={soundOn}
            onClick={() => setSoundOn((s) => !s)}
            className={pill(false)}
          >
            {soundOn ? m.soundOn : m.soundOff}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <SpecimenCell index="01" caption={m.cncSub} dark={dark}>
          <CncKeyButton
            label={m.cncLabel}
            travel={travel}
            finish={finish}
            onClick={() => clickSfx('on')}
          />
        </SpecimenCell>
        <SpecimenCell index="02" caption={m.magSub} dark={dark}>
          <MagneticButton
            label={m.magLabel}
            magnetic={magnetic}
            finish={finish}
            onClick={() => clickSfx('on')}
          />
        </SpecimenCell>
        <SpecimenCell index="03" caption={m.beamSub} dark={dark}>
          <SpecularBorderButton
            label={m.beamLabel}
            finish={finish}
            onClick={() => clickSfx('on')}
          />
        </SpecimenCell>
        <SpecimenCell index="04" caption={m.inkSub} dark={dark}>
          <OriginInkButton label={m.inkLabel} finish={finish} onClick={() => clickSfx('on')} />
        </SpecimenCell>
        <SpecimenCell index="05" caption={m.asyncSub} dark={dark}>
          <AsyncMorphButton
            labels={{ idle: m.asyncIdle, busy: m.asyncBusy, done: m.asyncDone }}
            finish={finish}
            onClick={() => clickSfx('latch')}
          />
        </SpecimenCell>
        <SpecimenCell index="06" caption={m.rollSub} dark={dark}>
          <ShutterRollButton label={m.rollLabel} finish={finish} onClick={() => clickSfx('on')} />
        </SpecimenCell>
      </div>

      <p
        className={`text-center font-mono text-[11px] ${dark ? 'text-[#7c8192]' : 'text-[#6c6860]'}`}
      >
        {m.hint}
      </p>
    </section>
  )
}
