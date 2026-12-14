'use client'

/** Runtime entry for /runtime/rotary-knob inside DemoBench sandboxed iframe. */
import { useEffect, useState } from 'react'
import { DEMO_CHANNEL, DEMO_PROTOCOL_VERSION, parseDemoMessage } from '../../demo/demo-bridge'
import { useDemoAutoplay } from '../../demo/use-demo-autoplay'
import { RotaryDetentKnob } from './rotary-knob'

const AUTOPLAY_STOPS = [0.25, 0.75, 0.5, 0.92, 0.33] as const

export function RotaryKnobRuntime() {
  const [values, setValues] = useState({ detents: 24, knobSpring: 16 })
  const [preset, setPreset] = useState<number | null>(null)

  useDemoAutoplay({
    everyMs: 1850,
    step: (count) => {
      const idx = count % AUTOPLAY_STOPS.length
      setPreset(AUTOPLAY_STOPS[idx] ?? 0.5)
    },
  })

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== window.parent) return
      const msg = parseDemoMessage(event.data)
      if (msg?.type !== 'knobs') return
      setValues((cur) => ({
        detents: typeof msg.values.detents === 'number' ? msg.values.detents : cur.detents,
        knobSpring:
          typeof msg.values.knobSpring === 'number' ? msg.values.knobSpring : cur.knobSpring,
      }))
    }
    window.addEventListener('message', onMessage)
    if (window.parent !== window) {
      window.parent.postMessage(
        { source: DEMO_CHANNEL, version: DEMO_PROTOCOL_VERSION, type: 'ready' },
        '*',
      )
    }
    return () => window.removeEventListener('message', onMessage)
  }, [])

  return (
    <main className="grid min-h-screen w-full place-items-center bg-[#09090b] p-2.5 sm:p-6">
      <div className="w-full min-w-0 max-w-2xl">
        <RotaryDetentKnob
          detents={values.detents}
          stiffness={values.knobSpring}
          autoplayPreset={preset}
        />
      </div>
    </main>
  )
}
