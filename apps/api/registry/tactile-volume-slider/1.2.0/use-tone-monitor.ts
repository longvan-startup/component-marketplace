'use client'

/** Optional soft reference-tone oscillator lifecycle hook for auditioning level changes. */
import { useEffect, useRef, useState } from 'react'

interface ToneHandle {
  ctx: AudioContext
  gain: GainNode
  oscs: OscillatorNode[]
}

function stopToneHandle(handle: ToneHandle | null) {
  if (!handle) return
  for (const osc of handle.oscs) {
    try {
      osc.stop()
    } catch {
      // Oscillator already stopped
    }
  }
  void handle.ctx.close().catch(() => {})
}

export function useToneMonitor(volume: number, muted: boolean) {
  const [monitorOn, setMonitorOn] = useState(false)
  const toneRef = useRef<ToneHandle | null>(null)

  useEffect(() => {
    const active = toneRef.current
    if (!active) return
    const targetGain = muted ? 0.0001 : Math.max(0.0001, (volume / 100) * 0.12)
    active.gain.gain.setTargetAtTime(targetGain, active.ctx.currentTime, 0.03)
  }, [muted, volume])

  useEffect(() => {
    return () => {
      stopToneHandle(toneRef.current)
      toneRef.current = null
    }
  }, [])

  const toggleMonitor = () => {
    if (monitorOn) {
      stopToneHandle(toneRef.current)
      toneRef.current = null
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

  return { monitorOn, toggleMonitor }
}
