'use client'

import type { StudioEqLabels } from './eq-labels'
import type { EqPresetId } from './eq-logic'

export const PRESET_ORDER: readonly EqPresetId[] = ['flat', 'bass', 'vocal', 'lofi', 'club']

function getPresetLabel(m: StudioEqLabels, id: EqPresetId): string {
  const map: Record<EqPresetId, string> = {
    flat: m.presetFlat,
    bass: m.presetBass,
    vocal: m.presetVocal,
    lofi: m.presetLofi,
    club: m.presetClub,
  }
  return map[id]
}

interface EqConsoleHeaderProps {
  labels: StudioEqLabels
  bare: boolean
  qFactor: number
  preset: EqPresetId | 'custom'
  playing: boolean
  onTogglePlay: () => void
  onSelectPreset: (id: EqPresetId) => void
}

/** Console header bar with Q badge, transport audition button, and segmented preset tray. */
export function EqConsoleHeader({
  labels,
  bare,
  qFactor,
  preset,
  playing,
  onTogglePlay,
  onSelectPreset,
}: EqConsoleHeaderProps) {
  return (
    <>
      <div className="eqm-header">
        <div className="eqm-title-group">
          <span aria-hidden="true" className="eqm-power-led" />
          {!bare ? <h2 className="eqm-title">{labels.heading}</h2> : null}
          <span className="eqm-q-badge">Q {qFactor.toFixed(1)}</span>
          {preset === 'custom' ? <span className="eqm-custom-tag">Custom</span> : null}
        </div>
        <div className="eqm-header-actions">
          <button
            type="button"
            aria-pressed={playing}
            onClick={onTogglePlay}
            className="eqm-transport"
          >
            <span aria-hidden="true" className="eqm-transport-led" />
            <span>{playing ? labels.stopTest : labels.playTest}</span>
          </button>
        </div>
      </div>

      <div className="eqm-preset-strip">
        <fieldset className="eqm-preset-tray" aria-label="EQ presets">
          {PRESET_ORDER.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={preset === id}
              onClick={() => onSelectPreset(id)}
              className="eqm-preset-btn"
            >
              {getPresetLabel(labels, id)}
            </button>
          ))}
        </fieldset>
      </div>
    </>
  )
}
