'use client'

/**
 * HoldToConfirm — Daylight-minimal confirmation card with precision fill sweep,
 * circular progress ring, early-release recoil, and emerald confirmed state.
 */
import './hold-to-confirm-tokens.css'
import './hold-to-confirm.css'
import './hold-confirm-button.css'
import './hold-confirm-async.css'
import './hold-confirm-status.css'
import { type KeyboardEvent, useState } from 'react'
import { type HoldScenario, stepHoldProgress } from './hold-confirm-audio'
import { HoldConfirmButton, type HoldTone } from './hold-confirm-button'
import { HoldStatusRow } from './hold-confirm-status'
import {
  DEFAULT_HOLD_LABELS,
  type HoldToConfirmLabels,
  resolveHoldView,
} from './hold-to-confirm-labels'
import { useHoldInterlock } from './use-hold-interlock'

export type { HoldScenario, HoldToConfirmLabels, HoldTone }
export { HoldConfirmButton, stepHoldProgress, useHoldInterlock }

const SCENARIOS: readonly HoldScenario[] = ['delete', 'deploy', 'transfer']

export interface HoldToConfirmProps {
  holdDuration?: number
  autoplayPhase?: 'idle' | 'charge' | 'reset'
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  labels?: Partial<HoldToConfirmLabels>
  onConfirm?: () => void | Promise<void>
  title?: string
  description?: string
  hideScenarios?: boolean
  label?: string
  tone?: HoldTone
  sound?: boolean
}

export function HoldToConfirm({
  holdDuration = 1200,
  autoplayPhase,
  autoplayTick,
  theme = 'light',
  bare = false,
  labels,
  onConfirm,
  title,
  description,
  hideScenarios = false,
  label,
  tone,
  sound = false,
}: HoldToConfirmProps) {
  const m: HoldToConfirmLabels = { ...DEFAULT_HOLD_LABELS, ...labels }
  const derivedPhase =
    autoplayTick !== undefined
      ? autoplayTick === 0
        ? 'idle'
        : (autoplayTick - 1) % 2 === 0
          ? 'charge'
          : 'reset'
      : autoplayPhase

  const [scenario, setScenario] = useState<HoldScenario>('delete')
  const h = useHoldInterlock(holdDuration, sound, derivedPhase, onConfirm)

  const selectScenario = (next: HoldScenario) => {
    setScenario(next)
    h.reset()
  }

  const onTabKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    const idx = SCENARIOS.indexOf(scenario)
    const step = e.key === 'ArrowRight' ? 1 : -1
    const next = SCENARIOS[(idx + step + SCENARIOS.length) % SCENARIOS.length]
    if (next) selectScenario(next)
  }

  const activeTone: HoldTone = tone ?? (scenario === 'delete' ? 'danger' : 'neutral')
  const view = resolveHoldView({
    scenario,
    labels,
    m,
    title,
    description,
    hideScenarios,
    label,
    locked: h.locked,
    confirming: h.confirming,
    error: h.error,
    earlyRelease: h.earlyRelease,
  })
  const safeDuration = Math.max(300, holdDuration)
  const durationSec = (safeDuration / 1000).toFixed(1)
  const remainingSec = Math.max(0, ((1 - h.pct) * safeDuration) / 1000).toFixed(1)
  const idleMeta = labels?.holdCue ?? `${durationSec}s`

  const button = (
    <HoldConfirmButton
      tone={activeTone}
      pct={h.pct}
      holding={h.holding}
      confirming={h.confirming}
      locked={h.locked}
      recoilFlash={h.recoilFlash}
      remainingSec={remainingSec}
      idleLabel={view.idleLabel}
      holdingLabel={m.holding}
      confirmingLabel={m.confirming}
      doneLabel={view.doneLabel}
      idleMeta={idleMeta}
      confirmingCue={m.confirmingCue}
      lockedCue={m.lockedCue}
      onStart={h.onStart}
      onEnd={h.onEnd}
    />
  )

  const statusContent = (
    <HoldStatusRow
      state={view.statusState}
      text={view.statusText}
      showReset={h.locked}
      resetLabel={m.reset}
      onReset={h.reset}
    />
  )

  return (
    <section aria-label={title ?? m.stageLabel} data-theme={theme} className="htc-root">
      {bare ? (
        <div className="htc-bare">
          {button}
          <div className="htc-status-row">{statusContent}</div>
        </div>
      ) : (
        <div className="htc-card">
          <div className="htc-body">
            {view.showTabs ? (
              <div
                role="tablist"
                aria-label={m.stageLabel}
                onKeyDown={onTabKeyDown}
                className="htc-tabs"
              >
                {SCENARIOS.map((id) => {
                  const tabLabel =
                    id === 'delete' ? m.tabDelete : id === 'deploy' ? m.tabDeploy : m.tabTransfer
                  return (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={scenario === id}
                      tabIndex={scenario === id ? 0 : -1}
                      data-hold-scenario={id}
                      onClick={() => selectScenario(id)}
                      className="htc-tab"
                    >
                      {tabLabel}
                    </button>
                  )
                })}
              </div>
            ) : null}

            <div className="htc-header">
              <div className="htc-title-row">
                <span
                  aria-hidden="true"
                  className="htc-dot"
                  data-tone={activeTone}
                  data-locked={h.locked ? 'true' : 'false'}
                />
                <h3 className="htc-title">{view.displayTitle}</h3>
              </div>
              {view.displayDesc ? <p className="htc-desc">{view.displayDesc}</p> : null}
            </div>

            {button}
          </div>

          <div className="htc-footer">{statusContent}</div>
        </div>
      )}
    </section>
  )
}
