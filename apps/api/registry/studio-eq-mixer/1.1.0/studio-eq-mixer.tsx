'use client'

/**
 * Studio EQ Mixer — 5-band graphic equalizer with full-spectrum Web Audio
 * BiquadFilterNode shaping, live post-EQ spectrum bars, SVG curve, and presets.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { createFrameLoop } from '@/lib/luva/frame-loop'
import { playTactileClick } from '@/lib/luva/tactile-click'
import { createEqAudioEngine, type EqAudioEngine } from './eq-audio-engine'
import { EqFaderColumn } from './eq-fader-column'
import { DEFAULT_STUDIO_EQ_LABELS, type StudioEqLabels } from './eq-labels'
import {
  buildEqCurveGeometry,
  clampGainDb,
  EQ_BANDS,
  EQ_PRESETS,
  type EqPresetId,
} from './eq-logic'

export type { EqPresetId } from './eq-logic'

const PRESET_ORDER: readonly EqPresetId[] = ['flat', 'bass', 'vocal', 'lofi', 'club']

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
  const isLight = theme === 'light'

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
      if (engineRef.current) {
        setLiveLevels(engineRef.current.readBandLevels())
      }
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
    if (!engineRef.current) {
      engineRef.current = createEqAudioEngine(gains, qFactor)
    }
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

  const curve = useMemo(() => buildEqCurveGeometry(gains), [gains])
  const presetLabel = (id: EqPresetId) =>
    id === 'flat'
      ? m.presetFlat
      : id === 'bass'
        ? m.presetBass
        : id === 'vocal'
          ? m.presetVocal
          : id === 'lofi'
            ? m.presetLofi
            : m.presetClub

  return (
    <section
      aria-label={m.stageLabel}
      className={
        bare
          ? 'flex w-full select-none flex-col gap-5'
          : `mx-auto flex w-full max-w-[600px] select-none flex-col gap-4 rounded-[22px] border p-4 transition-colors duration-200 sm:p-5 ${
              isLight
                ? 'border-black/10 bg-white text-[#18181b] shadow-[0_20px_48px_rgba(24,24,27,0.1)]'
                : 'border-white/10 bg-[#111218] text-[#f4f4f6] shadow-[0_20px_48px_rgba(0,0,0,0.48)]'
            }`
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            aria-pressed={playing}
            onClick={togglePlay}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold text-white transition-colors ${
              playing ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-[#7c3aed] hover:bg-[#6d28d9]'
            }`}
          >
            <span>{playing ? m.stopTest : m.playTest}</span>
          </button>
          {!bare ? (
            <span
              className={`hidden font-mono text-[10.5px] tracking-[0.12em] sm:inline ${
                isLight ? 'text-[#71717a]' : 'text-[#8b90a0]'
              }`}
            >
              {m.heading}
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-1">
          {PRESET_ORDER.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={preset === id}
              onClick={() => applyPreset(id)}
              className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                preset === id
                  ? 'border-[#7c3aed] bg-[#7c3aed] text-white'
                  : isLight
                    ? 'border-black/10 bg-[#f4f4f6] text-[#52525b] hover:text-[#18181b]'
                    : 'border-white/12 bg-[#181922] text-[#a1a1aa] hover:text-white'
              }`}
            >
              {presetLabel(id)}
            </button>
          ))}
        </div>
      </div>

      {/* Post-EQ live spectrum meter bars behind the smooth frequency response curve */}
      <div
        className={`relative h-[96px] w-full overflow-hidden rounded-2xl border ${
          isLight ? 'border-black/10 bg-[#f6f6f8]' : 'border-white/10 bg-[#181922]'
        }`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 grid grid-cols-5 items-end gap-3 px-6 pb-1 pt-3"
        >
          {EQ_BANDS.map((band, idx) => {
            const lvl = liveLevels[idx] ?? 0
            return (
              <div key={band.id} className="flex h-full items-end justify-center">
                <span
                  style={{ height: `${Math.max(4, Math.round(lvl * 100))}%` }}
                  className="w-8 rounded-t-md bg-emerald-500/25 transition-[height] duration-75"
                />
              </div>
            )
          })}
        </div>

        <svg
          viewBox="0 0 500 92"
          className="relative z-10 h-full w-full"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="luvaEqFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.38" />
              <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <line
            x1="0"
            y1="46"
            x2="500"
            y2="46"
            stroke={isLight ? 'rgba(24,24,27,0.16)' : 'rgba(255,255,255,0.16)'}
            strokeDasharray="4 4"
          />
          <path d={curve.areaPath} fill="url(#luvaEqFill)" />
          <path
            d={curve.linePath}
            fill="none"
            stroke="#8b5cf6"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {curve.points.map((pt, i) => (
            <circle
              key={EQ_BANDS[i]?.id ?? String(pt.x)}
              cx={pt.x}
              cy={pt.y}
              r="4"
              fill="#ffffff"
              stroke="#7c3aed"
              strokeWidth="2"
            />
          ))}
        </svg>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {EQ_BANDS.map((band, index) => (
          <EqFaderColumn
            key={band.id}
            label={band.label}
            gain={gains[index] ?? 0}
            isLight={isLight}
            onChange={(val) => updateBand(index, val)}
          />
        ))}
      </div>

      {!bare ? (
        <p
          className={`text-center font-mono text-[10.5px] ${
            isLight ? 'text-[#71717a]' : 'text-[#7f8494]'
          }`}
        >
          {m.hint}
        </p>
      ) : null}
    </section>
  )
}
