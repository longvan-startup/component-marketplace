'use client'

import { useEffect, useRef, useState } from 'react'
import { DEMO_CHANNEL, DEMO_PROTOCOL_VERSION, parseDemoMessage } from '../../demo/demo-bridge'
import { useDemoAutoplay } from '../../demo/use-demo-autoplay'
import { SandEarthGlobe } from './sand-earth-globe'

const PALETTES = ['gold', 'earth', 'violet'] as const

export function SandEarthGlobeRuntime() {
  const [values, setValues] = useState({ spinSpeed: 18, grainSize: 18 })
  const sceneRef = useRef<HTMLElement>(null)

  useDemoAutoplay({
    everyMs: 2600,
    step: (count) => {
      const root = sceneRef.current
      if (!root) return
      if (count % 2 === 0) {
        root.querySelector<HTMLButtonElement>('[data-earth-scatter]')?.click()
      } else {
        const next = PALETTES[Math.floor(count / 2) % PALETTES.length]
        root.querySelector<HTMLButtonElement>(`[data-earth-palette="${next}"]`)?.click()
      }
    },
  })

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== window.parent) return
      const msg = parseDemoMessage(event.data)
      if (msg?.type !== 'knobs') return
      setValues((cur) => ({
        spinSpeed: typeof msg.values.spinSpeed === 'number' ? msg.values.spinSpeed : cur.spinSpeed,
        grainSize: typeof msg.values.grainSize === 'number' ? msg.values.grainSize : cur.grainSize,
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
    <main ref={sceneRef} className="grid min-h-screen place-items-center bg-[#07080d] p-2.5 sm:p-8">
      <div className="w-full min-w-0 max-w-2xl">
        <SandEarthGlobe spinSpeed={values.spinSpeed} grainSize={values.grainSize} />
      </div>
    </main>
  )
}
