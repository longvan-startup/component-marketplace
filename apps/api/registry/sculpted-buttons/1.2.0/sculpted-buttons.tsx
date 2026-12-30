'use client'

/**
 * Sculpted Buttons — Neo-brutalist architectural specimen sheet presenting six
 * individually importable tactile button primitives in a 2x3 grid.
 */
import './sculpted-buttons-tokens.css'
import './sculpted-buttons-base.css'
import './sculpted-buttons-fx.css'
import './sculpted-buttons-motion.css'
import { type ReactNode, useEffect, useRef } from 'react'
import { playTactileClick } from '@/lib/luva/tactile-click'
import { CncPressButton, MagneticButton, SpotlightButton } from './sculpted-button-items'
import { AsyncStatusButton, InkRippleButton, RollLabelButton } from './sculpted-button-motion'
import {
  DEFAULT_SCULPTED_LABELS,
  type SculptedButtonsLabels,
  type SculptedButtonsProps,
} from './sculpted-button-shared'

export type {
  CncPressButtonProps,
  MagneticButtonProps,
  SpotlightButtonProps,
} from './sculpted-button-items'
export { CncPressButton, MagneticButton, SpotlightButton } from './sculpted-button-items'
export type {
  AsyncStatusButtonProps,
  InkRippleButtonProps,
  RollLabelButtonProps,
} from './sculpted-button-motion'
export { AsyncStatusButton, InkRippleButton, RollLabelButton } from './sculpted-button-motion'
export type {
  AsyncButtonStatus,
  ButtonSize,
  ButtonTheme,
  ButtonVariant,
  SculptedButtonBaseProps,
  SculptedButtonsLabels,
  SculptedButtonsProps,
} from './sculpted-button-shared'

function SpecimenCell({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <div className="sb-cell">
      <div className="sb-cell-stage">{children}</div>
      <p className="sb-caption">{caption}</p>
    </div>
  )
}

export function SculptedButtons({
  magnetic = 10,
  travel = 4,
  autoplayTick,
  theme = 'light',
  bare = false,
  labels,
}: SculptedButtonsProps) {
  const m: SculptedButtonsLabels = { ...DEFAULT_SCULPTED_LABELS, ...labels }
  const audioRef = useRef<AudioContext | null>(null)
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!autoplayTick) return
    const root = sectionRef.current
    if (!root) return
    const slot = (autoplayTick - 1) % 3
    if (slot === 0) {
      const btn = root.querySelector<HTMLButtonElement>('[data-sculpt-cnc]')
      if (!btn) return
      btn.dataset.sbPressed = 'true'
      const timer = setTimeout(() => {
        delete btn.dataset.sbPressed
      }, 240)
      return () => clearTimeout(timer)
    }
    if (slot === 1) {
      root.querySelector<HTMLButtonElement>('[data-sculpt-async]')?.click()
      return
    }
    const roll = root.querySelector<HTMLButtonElement>('[data-sculpt-roll]')
    if (!roll) return
    roll.dataset.sbRolled = 'true'
    const timer = setTimeout(() => {
      delete roll.dataset.sbRolled
    }, 680)
    return () => clearTimeout(timer)
  }, [autoplayTick])

  const clickSfx = (kind: 'on' | 'latch' = 'on') => {
    playTactileClick(audioRef, kind)
  }

  return (
    <section
      ref={sectionRef}
      aria-label={m.stageLabel}
      data-sb-theme={theme}
      data-sb-bare={bare ? 'true' : undefined}
      className="sb-sheet"
    >
      <div className="sb-grid">
        <SpecimenCell caption={m.cncSub}>
          <CncPressButton
            data-sculpt-cnc=""
            travel={travel}
            variant="neutral"
            theme={theme}
            onClick={() => clickSfx('on')}
          >
            {m.cncLabel}
          </CncPressButton>
        </SpecimenCell>

        <SpecimenCell caption={m.magSub}>
          <MagneticButton
            data-sculpt-mag=""
            magnetic={magnetic}
            variant="cobalt"
            theme={theme}
            onClick={() => clickSfx('on')}
          >
            {m.magLabel}
          </MagneticButton>
        </SpecimenCell>

        <SpecimenCell caption={m.beamSub}>
          <SpotlightButton variant="neutral" theme={theme} onClick={() => clickSfx('on')}>
            {m.beamLabel}
          </SpotlightButton>
        </SpecimenCell>

        <SpecimenCell caption={m.inkSub}>
          <InkRippleButton variant="vermilion" theme={theme} onClick={() => clickSfx('on')}>
            {m.inkLabel}
          </InkRippleButton>
        </SpecimenCell>

        <SpecimenCell caption={m.asyncSub}>
          <AsyncStatusButton
            data-sculpt-async=""
            variant="emerald"
            theme={theme}
            busyLabel={m.asyncBusy}
            doneLabel={m.asyncDone}
            onClick={(e) => {
              if (e.isTrusted) clickSfx('latch')
            }}
          >
            {m.asyncIdle}
          </AsyncStatusButton>
        </SpecimenCell>

        <SpecimenCell caption={m.rollSub}>
          <RollLabelButton
            data-sculpt-roll=""
            variant="neutral"
            theme={theme}
            hoverLabel={m.rollHover}
            onClick={() => clickSfx('on')}
          >
            {m.rollLabel}
          </RollLabelButton>
        </SpecimenCell>
      </div>
    </section>
  )
}
