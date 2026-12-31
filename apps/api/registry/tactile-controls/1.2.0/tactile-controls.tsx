'use client'

import { type ReactNode, useEffect, useRef, useState } from 'react'
import { playTactileClick } from '@/lib/luva/tactile-click'
import './tactile-controls-tokens.css'
import './tactile-controls.css'
import {
  BraunSlideSwitch,
  DayNightSwitch,
  RockerSwitch,
  SafetyBreakerSwitch,
  type TactileSwitchProps,
} from './tactile-switch'

export {
  BraunSlideSwitch,
  DayNightSwitch,
  RockerSwitch,
  SafetyBreakerSwitch,
  type TactileSwitchProps,
}

export interface TactileControlsLabels {
  stageLabel: string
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
  switchHeading?: string
  soundOn?: string
  soundOff?: string
  hint?: string
}

export interface TactileControlsProps {
  switchBounce?: number
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  labels?: Partial<TactileControlsLabels>
}

const DEFAULT_LABELS: TactileControlsLabels = {
  stageLabel: 'Brushed aluminum panel with four mechanical switches',
  braunTitle: 'Braun Slide',
  switchOn: 'On',
  switchOff: 'Off',
  rockerTitle: 'Power Rocker',
  rockerOn: 'Power I',
  rockerOff: 'Cutoff O',
  themeTitle: 'Day / Night',
  themeNight: 'Night',
  themeDay: 'Day',
  breakerTitle: 'Safety Breaker',
  breakerOn: 'Armed',
  breakerOff: 'Safe',
}

type IndicatorTone = 'idle' | 'emerald' | 'vermilion' | 'slate'

function SwitchBay({
  title,
  status,
  tone,
  children,
}: {
  title: string
  status: string
  tone: IndicatorTone
  children: ReactNode
}) {
  return (
    <div className="tc-bay">
      <div className="tc-legend">
        <span className="tc-title">{title}</span>
        <span className="tc-readout" data-tone={tone}>
          <span aria-hidden="true" className="tc-jewel" data-tone={tone} />
          <span>{status}</span>
        </span>
      </div>
      {children}
    </div>
  )
}

export function TactileControls({
  switchBounce = 16,
  autoplayTick,
  theme = 'light',
  bare = false,
  labels,
}: TactileControlsProps) {
  const m: TactileControlsLabels = { ...DEFAULT_LABELS, ...labels }
  const [braunOn, setBraunOn] = useState(true)
  const [rockerOn, setRockerOn] = useState(true)
  const [nightOn, setNightOn] = useState(true)
  const [breakerOn, setBreakerOn] = useState(false)
  const audioRef = useRef<AudioContext | null>(null)

  const handleFlip = (next: boolean, setter: (value: boolean) => void, latch?: boolean) => {
    setter(next)
    playTactileClick(audioRef, latch && next ? 'latch' : next ? 'on' : 'off')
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
      data-theme={theme}
      data-bare={bare ? 'true' : 'false'}
      className="tc-plate"
    >
      {!bare ? (
        <>
          <span aria-hidden="true" className="tc-screw tc-screw-tl" />
          <span aria-hidden="true" className="tc-screw tc-screw-tr" />
          <span aria-hidden="true" className="tc-screw tc-screw-bl" />
          <span aria-hidden="true" className="tc-screw tc-screw-br" />
        </>
      ) : null}

      <div className="tc-grid">
        <SwitchBay
          title={m.braunTitle}
          status={braunOn ? m.switchOn : m.switchOff}
          tone={braunOn ? 'emerald' : 'idle'}
        >
          <BraunSlideSwitch
            checked={braunOn}
            label={m.braunTitle}
            bounce={switchBounce}
            theme={theme}
            onCheckedChange={(next) => handleFlip(next, setBraunOn)}
          />
        </SwitchBay>

        <SwitchBay
          title={m.rockerTitle}
          status={rockerOn ? m.rockerOn : m.rockerOff}
          tone={rockerOn ? 'vermilion' : 'idle'}
        >
          <RockerSwitch
            checked={rockerOn}
            label={m.rockerTitle}
            bounce={switchBounce}
            theme={theme}
            onCheckedChange={(next) => handleFlip(next, setRockerOn)}
          />
        </SwitchBay>

        <SwitchBay
          title={m.themeTitle}
          status={nightOn ? m.themeNight : m.themeDay}
          tone={nightOn ? 'slate' : 'vermilion'}
        >
          <DayNightSwitch
            checked={nightOn}
            label={m.themeTitle}
            bounce={switchBounce}
            theme={theme}
            onCheckedChange={(next) => handleFlip(next, setNightOn)}
          />
        </SwitchBay>

        <SwitchBay
          title={m.breakerTitle}
          status={breakerOn ? m.breakerOn : m.breakerOff}
          tone={breakerOn ? 'vermilion' : 'idle'}
        >
          <SafetyBreakerSwitch
            checked={breakerOn}
            label={m.breakerTitle}
            bounce={switchBounce}
            theme={theme}
            onCheckedChange={(next) => handleFlip(next, setBreakerOn, true)}
          />
        </SwitchBay>
      </div>
    </section>
  )
}
