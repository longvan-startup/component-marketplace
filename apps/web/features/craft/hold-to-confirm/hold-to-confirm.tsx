'use client'

/**
 * Hold-to-Confirm Detent — High-stakes safety-interlock actuator with rising
 * ratchet audio ticks, clip-path sweep, early-release recoil feedback, and reset.
 */
import { useState } from 'react'
import { useMessages } from '../../../i18n/client'
import { useRuntimeTheme } from '../../demo/runtime-theme'
import { type HoldScenario, useHoldInterlock } from './hold-confirm-audio'
import { HoldConfirmButton } from './hold-confirm-button'

export function HoldToConfirm({
  holdDuration = 1200,
  autoplayPhase,
}: {
  holdDuration?: number
  autoplayPhase?: 'idle' | 'charge' | 'reset'
}) {
  const m = useMessages().craft.holdConfirm
  const light = useRuntimeTheme() === 'light'
  const [scenario, setScenario] = useState<HoldScenario>('delete')
  const [soundOn, setSoundOn] = useState(true)
  const { pct, holding, locked, earlyRelease, recoilFlash, onStart, onEnd, reset } =
    useHoldInterlock(holdDuration, soundOn, autoplayPhase)

  const selectScenario = (next: HoldScenario) => {
    setScenario(next)
    reset()
  }

  const meta =
    scenario === 'delete'
      ? { title: m.delTitle, desc: m.delDesc, idle: m.delIdle, done: m.delDone }
      : scenario === 'deploy'
        ? { title: m.depTitle, desc: m.depDesc, idle: m.depIdle, done: m.depDone }
        : { title: m.payTitle, desc: m.payDesc, idle: m.payIdle, done: m.payDone }

  const remainingSec = Math.max(0, ((1 - pct) * holdDuration) / 1000).toFixed(1)

  const pill = (active: boolean) =>
    `cursor-pointer whitespace-nowrap rounded-full border px-2.5 py-1 font-mono text-[11px] font-medium transition-colors ${
      active
        ? light
          ? 'border-[#161513] bg-[#161513] text-[#faf9f5]'
          : 'border-white bg-white text-[#101116]'
        : light
          ? 'border-black/14 bg-black/[0.04] text-[#4b4842] hover:bg-black/[0.08]'
          : 'border-white/14 bg-white/[0.04] text-[#b4b9c8] hover:bg-white/[0.1] hover:text-white'
    }`

  return (
    <section
      aria-label={m.stageLabel}
      className={`flex w-full select-none flex-col gap-4 rounded-[22px] border px-3.5 py-5 transition-colors duration-200 sm:px-6 sm:py-6 ${
        light
          ? 'border-black/12 bg-[#ebe8e0] text-[#181714] shadow-[0_18px_42px_rgba(0,0,0,0.08)]'
          : 'border-white/10 bg-[#111218] text-[#f4f4f6] shadow-[0_20px_48px_rgba(0,0,0,0.48)]'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p
          className={`font-mono text-[10.5px] tracking-[0.14em] ${light ? 'text-[#666159]' : 'text-[#848a9c]'}`}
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

      <div className="flex flex-wrap items-center gap-1.5">
        {(
          [
            ['delete', m.tabDelete],
            ['deploy', m.tabDeploy],
            ['transfer', m.tabTransfer],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            data-hold-scenario={id}
            onClick={() => selectScenario(id)}
            className={pill(scenario === id)}
          >
            {label}
          </button>
        ))}
      </div>

      <div
        className={`flex flex-col gap-3.5 rounded-2xl border p-4 ${
          light ? 'border-black/10 bg-[#faf9f5]' : 'border-white/8 bg-[#171923]/75'
        }`}
      >
        <div className="flex flex-col gap-1">
          <p className={`text-sm font-semibold ${light ? 'text-[#181714]' : 'text-white'}`}>
            {meta.title}
          </p>
          <p className={`text-xs leading-relaxed ${light ? 'text-[#555048]' : 'text-[#9ca2b4]'}`}>
            {meta.desc}
          </p>
        </div>

        <HoldConfirmButton
          scenario={scenario}
          pct={pct}
          holding={holding}
          locked={locked}
          recoilFlash={recoilFlash}
          remainingSec={remainingSec}
          idleLabel={meta.idle}
          holdingLabel={m.holding}
          doneLabel={meta.done}
          holdCue={m.holdCue}
          lockedCue={m.lockedCue}
          light={light}
          onStart={onStart}
          onEnd={onEnd}
        />

        <div className="flex min-h-[28px] flex-wrap items-center justify-between gap-2">
          <p className={`font-mono text-[11px] ${light ? 'text-[#5b564e]' : 'text-[#989eb0]'}`}>
            {locked ? m.statusConfirmed : earlyRelease ? m.statusEarly : m.statusReady}
          </p>
          {locked ? (
            <button
              type="button"
              data-hold-reset=""
              onClick={reset}
              className={`cursor-pointer rounded-full border px-3 py-1 font-mono text-[11px] transition-colors ${
                light
                  ? 'border-black/16 bg-black/[0.05] text-[#181714] hover:bg-black/[0.1]'
                  : 'border-white/18 bg-white/[0.06] text-white hover:bg-white/[0.14]'
              }`}
            >
              {m.reset}
            </button>
          ) : null}
        </div>
      </div>

      <p
        className={`text-center font-mono text-[11px] ${light ? 'text-[#6a655d]' : 'text-[#7c8192]'}`}
      >
        {m.hint}
      </p>
    </section>
  )
}
