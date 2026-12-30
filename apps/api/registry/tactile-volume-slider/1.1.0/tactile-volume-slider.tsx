'use client'

/**
 * Tactile Volume Slider — Graduated LED acoustic volume controller with elastic
 * edge stretch, dynamic speaker waves, step ticks, and optional live Web Audio monitor.
 */
import {
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
  type WheelEvent,
} from 'react'
import { playTactileClick } from '@/lib/luva/tactile-click'
import { DEFAULT_VOLUME_LABELS, type TactileVolumeLabels } from './volume-labels'
import { buildVolumeBars, clampVolume, resolveVolumeTier, volumeToDecibels } from './volume-math'
import { VolumeSpeakerIcon } from './volume-speaker-icon'

const BAR_COLORS = {
  emerald: 'bg-emerald-500',
  violet: 'bg-[#7c3aed]',
  amber: 'bg-amber-400',
  rose: 'bg-rose-500',
} as const

export function TactileVolumeSlider({
  defaultValue = 64,
  barCount = 24,
  autoplayTick,
  theme = 'dark',
  bare = false,
  labels,
  onChange,
  onMuteChange,
}: {
  defaultValue?: number
  barCount?: number
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  labels?: Partial<TactileVolumeLabels>
  onChange?: (volume: number) => void
  onMuteChange?: (muted: boolean) => void
}) {
  const m: TactileVolumeLabels = { ...DEFAULT_VOLUME_LABELS, ...labels }
  const isLight = theme === 'light'

  const [volume, setVolume] = useState(() => clampVolume(defaultValue))
  const [muted, setMuted] = useState(false)
  const [monitorOn, setMonitorOn] = useState(false)
  const [edgeStretch, setEdgeStretch] = useState(0)

  const trackRef = useRef<HTMLDivElement>(null)
  const draggingRef = useRef(false)
  const lastBucketRef = useRef(Math.floor(clampVolume(defaultValue) / 10))
  const clickAudioRef = useRef<AudioContext | null>(null)
  const toneRef = useRef<{ ctx: AudioContext; gain: GainNode; oscs: OscillatorNode[] } | null>(null)

  useEffect(() => {
    setVolume(clampVolume(defaultValue))
  }, [defaultValue])

  useEffect(() => {
    if (!autoplayTick) return
    const steps = [28, 64, 92, 48]
    const next = steps[autoplayTick % steps.length] ?? 64
    setMuted(false)
    setVolume(next)
  }, [autoplayTick])

  useEffect(() => {
    const active = toneRef.current
    if (!active) return
    const gainVal = muted ? 0.0001 : Math.max(0.0001, (volume / 100) * 0.12)
    active.gain.gain.setTargetAtTime(gainVal, active.ctx.currentTime, 0.03)
  }, [muted, volume])

  useEffect(() => {
    return () => {
      if (toneRef.current) {
        for (const osc of toneRef.current.oscs) {
          try {
            osc.stop()
          } catch {
            // already stopped
          }
        }
        void toneRef.current.ctx.close().catch(() => {})
        toneRef.current = null
      }
    }
  }, [])

  const toggleMonitor = () => {
    if (monitorOn) {
      if (toneRef.current) {
        for (const osc of toneRef.current.oscs) {
          try {
            osc.stop()
          } catch {
            // ignore
          }
        }
        void toneRef.current.ctx.close().catch(() => {})
        toneRef.current = null
      }
      setMonitorOn(false)
      return
    }
    if (typeof window === 'undefined') return
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return
    const ctx = new Ctor()
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 720
    const gain = ctx.createGain()
    gain.gain.value = muted ? 0.0001 : Math.max(0.0001, (volume / 100) * 0.12)
    filter.connect(gain)
    gain.connect(ctx.destination)
    const oscs = [220, 277.18, 329.63].map((freq) => {
      const osc = ctx.createOscillator()
      osc.type = 'triangle'
      osc.frequency.value = freq
      osc.connect(filter)
      osc.start()
      return osc
    })
    toneRef.current = { ctx, gain, oscs }
    setMonitorOn(true)
  }

  const updateVolume = (raw: number) => {
    const next = clampVolume(raw)
    setMuted(next === 0)
    setVolume(next)
    onChange?.(next)
    const bucket = Math.floor(next / 10)
    if (bucket !== lastBucketRef.current) {
      lastBucketRef.current = bucket
      playTactileClick(clickAudioRef, next > 85 ? 'latch' : 'on')
    }
  }

  const scrubFromClientX = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect()
    if (!rect || rect.width <= 0) return
    const ratio = (clientX - rect.left) / rect.width
    if (ratio < 0) setEdgeStretch(Math.max(-6, ratio * 24))
    else if (ratio > 1) setEdgeStretch(Math.min(6, (ratio - 1) * 24))
    else setEdgeStretch(0)
    updateVolume(ratio * 100)
  }

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    scrubFromClientX(e.clientX)
  }

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return
    scrubFromClientX(e.clientX)
  }

  const onUp = () => {
    draggingRef.current = false
    setEdgeStretch(0)
  }

  const onWheel = (e: WheelEvent<HTMLDivElement>) => {
    e.preventDefault()
    updateVolume(volume + (e.deltaY < 0 ? 4 : -4))
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault()
      updateVolume(volume + 5)
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault()
      updateVolume(volume - 5)
    } else if (e.key === 'm' || e.key === 'M') {
      e.preventDefault()
      toggleMute()
    }
  }

  const toggleMute = () => {
    const nextMuted = !muted
    setMuted(nextMuted)
    if (!nextMuted && volume === 0) setVolume(40)
    playTactileClick(clickAudioRef, nextMuted ? 'off' : 'on')
    onMuteChange?.(nextMuted)
  }

  const tier = resolveVolumeTier(volume, muted)
  const bars = useMemo(() => buildVolumeBars(volume, muted, barCount), [barCount, muted, volume])
  const effectiveVol = muted ? 0 : volume

  return (
    <section
      aria-label={m.stageLabel}
      className={
        bare
          ? 'flex w-full select-none flex-col gap-4'
          : `mx-auto flex w-full max-w-[460px] select-none flex-col gap-4 rounded-[22px] border p-4 transition-colors duration-200 sm:p-5 ${
              isLight
                ? 'border-black/10 bg-white text-[#18181b] shadow-[0_20px_48px_rgba(24,24,27,0.1)]'
                : 'border-white/10 bg-[#111218] text-[#f4f4f6] shadow-[0_20px_48px_rgba(0,0,0,0.48)]'
            }`
      }
    >
      {!bare ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p
            className={`font-mono text-[10.5px] tracking-[0.14em] ${isLight ? 'text-[#71717a]' : 'text-[#8b90a0]'}`}
          >
            {m.heading}
          </p>
          <button
            type="button"
            aria-pressed={monitorOn}
            onClick={toggleMonitor}
            className={`cursor-pointer rounded-full border px-3 py-1 font-mono text-[10.5px] font-bold transition-colors ${
              monitorOn
                ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-500'
                : isLight
                  ? 'border-black/12 bg-black/[0.04] text-[#52525b]'
                  : 'border-white/12 bg-white/[0.05] text-[#a1a1aa]'
            }`}
          >
            {monitorOn ? m.monitorOn : m.monitorOff}
          </button>
        </div>
      ) : null}

      <div className="flex items-end justify-between gap-2">
        <div className="flex items-baseline gap-2">
          <span className="font-mono text-4xl font-black tracking-tight tabular-nums">
            {effectiveVol}%
          </span>
          <span
            className={`font-mono text-xs font-semibold tabular-nums ${
              tier === 'peak' ? 'text-rose-500' : isLight ? 'text-[#71717a]' : 'text-[#8b90a0]'
            }`}
          >
            {muted ? m.mutedBadge : volumeToDecibels(volume, muted)}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {[0, 35, 70, 100].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => updateVolume(preset)}
              className={`cursor-pointer rounded-lg border px-2 py-1 font-mono text-[10px] font-bold transition-colors ${
                effectiveVol === preset
                  ? 'border-[#7c3aed] bg-[#7c3aed] text-white'
                  : isLight
                    ? 'border-black/10 bg-[#f4f4f6] text-[#52525b]'
                    : 'border-white/10 bg-[#181922] text-[#a1a1aa]'
              }`}
            >
              {preset}%
            </button>
          ))}
        </div>
      </div>

      <div
        style={{
          transform: edgeStretch !== 0 ? `translateX(${edgeStretch}px) scaleX(1.02)` : 'none',
        }}
        className="flex items-center gap-2.5 transition-transform duration-150 ease-out"
      >
        <button
          type="button"
          aria-pressed={muted}
          aria-label={muted ? m.unmuteToggle : m.muteToggle}
          onClick={toggleMute}
          className={`grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl border transition-colors ${
            muted
              ? 'border-rose-500/45 bg-rose-500/15 text-rose-500'
              : isLight
                ? 'border-black/10 bg-[#f4f4f6] text-[#18181b] hover:bg-[#eaeaef]'
                : 'border-white/12 bg-[#181922] text-white hover:bg-[#222431]'
          }`}
        >
          <VolumeSpeakerIcon tier={tier} />
        </button>

        <div
          ref={trackRef}
          role="slider"
          tabIndex={0}
          aria-label={m.sliderAria}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={effectiveVol}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onWheel={onWheel}
          onKeyDown={onKeyDown}
          className={`relative flex h-14 flex-1 cursor-ew-resize touch-none items-end gap-[3px] rounded-2xl border px-3 py-2.5 outline-none focus-visible:ring-2 focus-visible:ring-[#7c3aed] ${
            isLight ? 'border-black/10 bg-[#f4f4f6]' : 'border-white/10 bg-[#181922]'
          }`}
        >
          {bars.map((bar) => (
            <span
              key={bar.index}
              style={{ height: `${bar.heightPct}%` }}
              className={`flex-1 rounded-full transition-colors duration-100 ${
                bar.active ? BAR_COLORS[bar.tone] : isLight ? 'bg-black/12' : 'bg-white/12'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          aria-label={m.maxButton}
          onClick={() => updateVolume(100)}
          className={`grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl border transition-colors ${
            isLight
              ? 'border-black/10 bg-[#f4f4f6] text-[#18181b] hover:bg-[#eaeaef]'
              : 'border-white/12 bg-[#181922] text-white hover:bg-[#222431]'
          }`}
        >
          <VolumeSpeakerIcon tier="peak" />
        </button>
      </div>

      {!bare ? (
        <p
          className={`text-center font-mono text-[10.5px] ${isLight ? 'text-[#71717a]' : 'text-[#7f8494]'}`}
        >
          {m.hint}
        </p>
      ) : null}
    </section>
  )
}
