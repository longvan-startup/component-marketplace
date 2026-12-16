'use client'

/**
 * Hold-to-Confirm Detent — High-stakes safety-interlock actuator with rising
 * ratchet audio ticks, clip-path sweep, early-release recoil feedback, and reset.
 */
import { useState } from 'react'
import { type HoldScenario, useHoldInterlock } from './hold-confirm-audio'
import { HoldConfirmButton } from './hold-confirm-button'

export interface HoldToConfirmLabels {
  stageLabel: string
  heading: string
  soundOn: string
  soundOff: string
  tabDelete: string
  tabDeploy: string
  tabTransfer: string
  delTitle: string
  delDesc: string
  delIdle: string
  delDone: string
  depTitle: string
  depDesc: string
  depIdle: string
  depDone: string
  payTitle: string
  payDesc: string
  payIdle: string
  payDone: string
  holding: string
  holdCue: string
  lockedCue: string
  statusReady: string
  statusEarly: string
  statusConfirmed: string
  reset: string
  hint: string
}

const DEFAULT_LABELS: HoldToConfirmLabels = {
  stageLabel: 'Hold-to-confirm safety interlock button',
  heading: 'SAFETY LOCK · HOLD TO CONFIRM',
  soundOn: 'Haptic sfx: On',
  soundOff: 'Haptic sfx: Off',
  tabDelete: 'Delete app',
  tabDeploy: 'Deploy prod',
  tabTransfer: 'Wire funds',
  delTitle: 'Permanently delete workspace',
  delDesc: 'Removes all published builds and active API keys tied to this space.',
  delIdle: 'Hold to delete workspace',
  delDone: 'Workspace deleted',
  depTitle: 'Promote release to Production',
  depDesc: 'Routes live customer traffic to verified build v2.8 right away.',
  depIdle: 'Hold to deploy release',
  depDone: 'Release v2.8 live',
  payTitle: 'Authorize $1,250.00 transfer',
  payDesc: 'Signs an immediate payout to the verified studio vendor account.',
  payIdle: 'Hold to authorize wire',
  payDone: 'Transfer authorized',
  holding: 'Arming latch...',
  holdCue: 'HOLD',
  lockedCue: 'LOCKED',
  statusReady: 'Press and hold pointer or Space until the ring locks.',
  statusEarly: 'Released early. Keep holding slightly longer to lock.',
  statusConfirmed: 'Action confirmed safely with receipt (#LV-842).',
  reset: 'Reset',
  hint: 'Hold pointer, touch, or Space key; early release recoils to 0',
}

export function HoldToConfirm({
  holdDuration = 1200,
  autoplayPhase,
  autoplayTick,
  labels,
}: {
  holdDuration?: number
  autoplayPhase?: 'idle' | 'charge' | 'reset'
  autoplayTick?: number
  labels?: Partial<HoldToConfirmLabels>
}) {
  const m: HoldToConfirmLabels = { ...DEFAULT_LABELS, ...labels }
  const derivedPhase =
    autoplayTick !== undefined
      ? autoplayTick === 0
        ? 'idle'
        : (autoplayTick - 1) % 2 === 0
          ? 'charge'
          : 'reset'
      : autoplayPhase

  const [scenario, setScenario] = useState<HoldScenario>('delete')
  const [soundOn, setSoundOn] = useState(true)
  const { pct, holding, locked, earlyRelease, recoilFlash, onStart, onEnd, reset } =
    useHoldInterlock(holdDuration, soundOn, derivedPhase)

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
        ? 'border-white bg-white text-[#101116]'
        : 'border-white/14 bg-white/[0.04] text-[#b4b9c8] hover:bg-white/[0.1] hover:text-white'
    }`

  return (
    <section
      aria-label={m.stageLabel}
      className="flex w-full select-none flex-col gap-4 rounded-[22px] border border-white/10 bg-[#111218] px-3.5 py-5 text-[#f4f4f6] shadow-[0_20px_48px_rgba(0,0,0,0.48)] sm:px-6 sm:py-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[10.5px] tracking-[0.14em] text-[#848a9c]">{m.heading}</p>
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

      <div className="flex flex-col gap-3.5 rounded-2xl border border-white/8 bg-[#171923]/75 p-4">
        <div className="flex flex-col gap-1">
          <p className="text-sm font-semibold text-white">{meta.title}</p>
          <p className="text-xs leading-relaxed text-[#9ca2b4]">{meta.desc}</p>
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
          onStart={onStart}
          onEnd={onEnd}
        />

        <div className="flex min-h-[28px] flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-[11px] text-[#989eb0]">
            {locked ? m.statusConfirmed : earlyRelease ? m.statusEarly : m.statusReady}
          </p>
          {locked ? (
            <button
              type="button"
              data-hold-reset=""
              onClick={reset}
              className="cursor-pointer rounded-full border border-white/18 bg-white/[0.06] px-3 py-1 font-mono text-[11px] text-white transition-colors hover:bg-white/[0.14]"
            >
              {m.reset}
            </button>
          ) : null}
        </div>
      </div>

      <p className="text-center font-mono text-[11px] text-[#7c8192]">{m.hint}</p>
    </section>
  )
}
