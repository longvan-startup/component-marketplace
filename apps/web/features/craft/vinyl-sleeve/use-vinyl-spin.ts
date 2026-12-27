'use client'

import { createFrameLoop, prefersReducedMotion } from '@marketplace/web-kit/lib/gsap'
/** Viewport- and visibility-aware frame loop driving vinyl platter spin & EQ bars. */
import { type RefObject, useEffect, useRef } from 'react'
import type { VinylAudioEngine } from './vinyl-audio'
import type { VinylArtId } from './vinyl-audio-tracks'

export interface VinylRuntimeState {
  playing: boolean
  rpm: number
  soundOn: boolean
  art: VinylArtId
}

export function useVinylSpinLoop(refs: {
  rootRef: RefObject<HTMLDivElement | null>
  groovesRef: RefObject<HTMLDivElement | null>
  eqRef: RefObject<HTMLDivElement | null>
  audioRef: RefObject<VinylAudioEngine | null>
  stateRef: RefObject<VinylRuntimeState>
}) {
  const spinRef = useRef({ angle: 0, speed: 0, clock: 0 })
  const loopRef = useRef<{ wake: () => void; sleep: () => void } | null>(null)

  useEffect(() => {
    const root = refs.rootRef.current
    if (!root || prefersReducedMotion()) return
    let visible = true
    const loop = createFrameLoop((dt) => {
      const s = refs.stateRef.current
      const sp = spinRef.current
      const clampedDt = Math.min(dt, 0.05)
      sp.speed += ((s.playing ? s.rpm * 2.2 : 0) - sp.speed) * (s.playing ? 0.09 : 0.16)
      sp.angle = (sp.angle + sp.speed * clampedDt) % 360
      sp.clock += clampedDt
      if (refs.groovesRef.current)
        refs.groovesRef.current.style.transform = `rotate(${sp.angle.toFixed(1)}deg)`
      const bars = refs.eqRef.current?.children
      if (bars) {
        for (let i = 0; i < bars.length; i += 1) {
          const bar = bars[i] as HTMLElement | undefined
          if (bar) {
            const h = 4 + Math.abs(Math.sin(sp.clock * 7.5 + i * 1.4)) * 12
            bar.style.height = `${s.playing ? h.toFixed(1) : '3'}px`
          }
        }
      }
      if (!s.playing && sp.speed < 0.25) loop.sleep()
    })
    loopRef.current = loop

    const sync = () => {
      const s = refs.stateRef.current
      const active = visible && !document.hidden
      if (active && (s.playing || spinRef.current.speed > 0.25)) loop.wake()
      else loop.sleep()
      refs.audioRef.current?.sync({ ...s, playing: active && s.playing })
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting)
      sync()
    })
    io.observe(root)
    document.addEventListener('visibilitychange', sync)
    sync()
    return () => {
      loop.sleep()
      io.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }, [refs.audioRef, refs.eqRef, refs.groovesRef, refs.rootRef, refs.stateRef])

  return loopRef
}
