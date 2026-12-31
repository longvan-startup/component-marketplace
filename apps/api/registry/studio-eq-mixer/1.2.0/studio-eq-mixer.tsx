'use client'

/**
 * Studio EQ Mixer — 5-band parametric mastering console EQ rack module with
 * live BiquadFilterNode shaping, calibrated response curve, and studio presets.
 */
import { useEffect, useRef, useState } from 'react'
import { createFrameLoop } from '@/lib/luva/frame-loop'
import { playTactileClick } from '@/lib/luva/tactile-click'
import { createEqAudioEngine, type EqAudioEngine } from './eq-audio-engine'
import { EqConsoleHeader, PRESET_ORDER } from './eq-console-header'
import { EqFaderColumn } from './eq-fader-column'
import { DEFAULT_STUDIO_EQ_LABELS, type StudioEqLabels } from './eq-labels'
import { clampGainDb, EQ_BANDS, EQ_PRESETS, type EqPresetId } from './eq-logic'
import { EQ_BAND_FILTER_TAGS } from './eq-response'
import { EqScopeDisplay } from './eq-scope-display'
import './eq-tokens.css'
import './studio-eq-mixer.css'
import './eq-presets.css'
import './eq-scope.css'
import './eq-faders.css'
import './eq-cap-meter.css'

export type { EqPresetId } from './eq-logic'

export function StudioEqMixer({
  defaultPreset = 'flat',
  qFactor = 1.1,
  autoplayTick,
  theme = 'dark',
  bare = false,
  labels,
  onChangeBands,
}: {
  defaultPreset?: EqPresetId
  qFactor?: number
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  labels?: Partial<StudioEqLabels>
  onChangeBands?: (gains: readonly number[]) => void
}) {
  const m: StudioEqLabels = { ...DEFAULT_STUDIO_EQ_LABELS, ...labels }
  const [preset, setPreset] = useState<EqPresetId | 'custom'>(defaultPreset)
  const [gains, setGains] = useState<number[]>(() => [
    ...(EQ_PRESETS[defaultPreset] ?? EQ_PRESETS.flat),
  ])
  const [playing, setPlaying] = useState(false)
  const [liveLevels, setLiveLevels] = useState<number[]>([0, 0, 0, 0, 0])

  const clickAudioRef = useRef<AudioContext | null>(null)
  const engineRef = useRef<EqAudioEngine | null>(null)

  useEffect(() => {
    setPreset(defaultPreset)
    setGains([...(EQ_PRESETS[defaultPreset] ?? EQ_PRESETS.flat)])
  }, [defaultPreset])

  useEffect(() => {
    if (!autoplayTick) return
    const nextPreset = PRESET_ORDER[autoplayTick % PRESET_ORDER.length] ?? 'flat'
    setPreset(nextPreset)
    setGains([...EQ_PRESETS[nextPreset]])
  }, [autoplayTick])

  useEffect(() => {
    engineRef.current?.updateBands(gains, qFactor)
  }, [gains, qFactor])

  useEffect(() => {
    if (!playing) {
      setLiveLevels([0, 0, 0, 0, 0])
      return
    }
    const loop = createFrameLoop(() => {
      if (engineRef.current) setLiveLevels(engineRef.current.readBandLevels())
    })
    loop.wake()
    return () => loop.sleep()
  }, [playing])

  useEffect(() => {
    return () => {
      engineRef.current?.dispose()
      engineRef.current = null
    }
  }, [])

  const togglePlay = () => {
    if (playing) {
      engineRef.current?.stop()
      setPlaying(false)
      return
    }
    if (!engineRef.current) engineRef.current = createEqAudioEngine(gains, qFactor)
    engineRef.current?.updateBands(gains, qFactor)
    engineRef.current?.start()
    setPlaying(true)
  }

  const applyPreset = (id: EqPresetId) => {
    const next = [...EQ_PRESETS[id]]
    setPreset(id)
    setGains(next)
    playTactileClick(clickAudioRef, 'on')
    onChangeBands?.(next)
  }

  const updateBand = (index: number, nextGain: number) => {
    const safe = clampGainDb(nextGain)
    setPreset('custom')
    setGains((prev) => {
      const next = prev.map((v, i) => (i === index ? safe : v))
      if (safe === 0 && prev[index] !== 0) playTactileClick(clickAudioRef, 'off')
      onChangeBands?.(next)
      return next
    })
  }

  const body = (
    <div className="eqm-body">
      <EqConsoleHeader
        labels={m}
        bare={bare}
        qFactor={qFactor}
        preset={preset}
        playing={playing}
        onTogglePlay={togglePlay}
        onSelectPreset={applyPreset}
      />

      <div className="eqm-scope-wrap">
        <EqScopeDisplay
          gains={gains}
          qFactor={qFactor}
          liveLevels={liveLevels}
          playing={playing}
          onChangeBand={updateBand}
        />
      </div>

      <div className="eqm-bank">
        {EQ_BANDS.map((band, index) => (
          <EqFaderColumn
            key={band.id}
            label={band.label}
            filterTag={EQ_BAND_FILTER_TAGS[index] ?? 'Bell'}
            gain={gains[index] ?? 0}
            level={liveLevels[index] ?? 0}
            playing={playing}
            onChange={(val) => updateBand(index, val)}
          />
        ))}
      </div>
    </div>
  )

  return (
    <section
      data-theme={theme}
      aria-label={m.stageLabel}
      className={bare ? 'eqm-root eqm-bare' : 'eqm-root'}
    >
      {bare ? (
        body
      ) : (
        <div className="eqm-rack">
          <div className="eqm-flange" aria-hidden="true">
            <span className="eqm-screw" />
            <span className="eqm-screw" />
          </div>
          {body}
          <div className="eqm-flange eqm-flange--right" aria-hidden="true">
            <span className="eqm-screw" />
            <span className="eqm-screw" />
          </div>
        </div>
      )}
    </section>
  )
}
