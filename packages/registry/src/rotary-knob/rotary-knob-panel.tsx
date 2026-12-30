'use client'

/** Recessed glass readout aperture, calibrated level bar, quick stops, and 3 channel memory keys. */
import type { ReactElement } from 'react'
import './rotary-knob-panel.css'
import './rotary-knob-memory.css'
import { formatChannelReadout, type KnobChannel, splitReadoutParts } from './rotary-knob-math'

const SNAP_STOPS = [0, 0.25, 0.5, 0.75, 1] as const
const METER_BARS = [
  'm1',
  'm2',
  'm3',
  'm4',
  'm5',
  'm6',
  'm7',
  'm8',
  'm9',
  'm10',
  'm11',
  'm12',
  'm13',
  'm14',
  'm15',
  'm16',
] as const

interface ChannelItem {
  id: KnobChannel
  label: string
}

export function RotaryReadoutPanel({
  channel,
  channelValues,
  channels,
  step,
  detents,
  norm,
  readout,
  stepLabel,
  stopsLabel,
  memoryLabel,
  onSnap,
  onSelectChannel,
}: {
  channel: KnobChannel
  channelValues: Record<KnobChannel, number>
  channels: readonly ChannelItem[]
  step: number
  detents: number
  norm: number
  readout: string
  stepLabel: string
  stopsLabel: string
  memoryLabel: string
  onSnap: (stop: number) => void
  onSelectChannel: (next: KnobChannel) => void
}): ReactElement {
  const { value, unit } = splitReadoutParts(readout)
  const litBars = Math.round(norm * METER_BARS.length)
  const activeChannelLabel = channels.find((item) => item.id === channel)?.label ?? channel

  return (
    <div className="rka-panel">
      <div className="rka-window">
        <div className="rka-meta-row">
          <span className="rka-channel-title">{activeChannelLabel}</span>
          <span className="rka-detent-count">
            {stepLabel} <span className="rka-detent-active">{step}</span>
            {' / '}
            {Math.round(Math.max(4, detents))}
          </span>
        </div>

        <p data-knob-readout="" className="rka-readout">
          <span className="rka-readout-val">{value}</span>
          {unit ? <span className="rka-readout-unit">{unit}</span> : null}
        </p>

        <div className="rka-meter" aria-hidden="true">
          {METER_BARS.map((id, idx) => {
            const lit = idx < litBars
            const peak = lit && idx >= METER_BARS.length - 3
            return (
              <span
                key={id}
                className="rka-meter-bar"
                data-lit={lit && !peak ? 'true' : 'false'}
                data-peak={peak ? 'true' : 'false'}
              />
            )
          })}
        </div>
      </div>

      <fieldset className="rka-stops" aria-label={stopsLabel}>
        {SNAP_STOPS.map((stop) => {
          const pct = Math.round(stop * 100)
          const active = Math.abs(norm - stop) < 0.03
          return (
            <button
              key={stop}
              type="button"
              data-knob-snap={pct}
              data-active={active ? 'true' : 'false'}
              aria-pressed={active}
              onClick={() => onSnap(stop)}
              className="rka-stop-btn"
            >
              {pct}
            </button>
          )
        })}
      </fieldset>

      <fieldset className="rka-memory" aria-label={memoryLabel}>
        {channels.map((item) => {
          const active = item.id === channel
          const stored = formatChannelReadout(item.id, channelValues[item.id])
          return (
            <button
              key={item.id}
              type="button"
              data-knob-channel={item.id}
              data-active={active ? 'true' : 'false'}
              aria-pressed={active}
              onClick={() => onSelectChannel(item.id)}
              className="rka-mem-key"
            >
              <span className="rka-mem-head">
                <span className="rka-mem-led" aria-hidden="true" />
                <span>{item.label}</span>
              </span>
              <span className="rka-mem-val">{stored}</span>
            </button>
          )
        })}
      </fieldset>
    </div>
  )
}
