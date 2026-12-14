'use client'

import { useEffect, useRef, useState } from 'react'
import { DEMO_CHANNEL, DEMO_PROTOCOL_VERSION, parseDemoMessage } from '../../demo/demo-bridge'
import { useDemoAutoplay } from '../../demo/use-demo-autoplay'
import { FluidInkRibbon } from './fluid-ink-ribbon'

const PALETTES = ['cobalt', 'indigo', 'teal'] as const

export function FluidInkRibbonRuntime() {
  const [values, setValues] = useState({ flowSpeed: 42, swirl: 62 })
  const sceneRef = useRef<HTMLElement>(null)

  useDemoAutoplay({
    everyMs: 2400,
    step: (count) => {
      const root = sceneRef.current
      if (!root) return
      root.querySelector<HTMLButtonElement>('[data-ink-inject]')?.click()
      const next = PALETTES[count % PALETTES.length]
      root.querySelector<HTMLButtonElement>(`[data-ink-palette="${next}"]`)?.click()
    },
  })

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== window.parent) return
      const msg = parseDemoMessage(event.data)
      if (msg?.type !== 'knobs') return
      setValues((cur) => ({
        flowSpeed: typeof msg.values.flowSpeed === 'number' ? msg.values.flowSpeed : cur.flowSpeed,
        swirl: typeof msg.values.swirl === 'number' ? msg.values.swirl : cur.swirl,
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
    <main ref={sceneRef} className="grid min-h-screen place-items-center bg-[#03040a] p-2.5 sm:p-8">
      <div className="w-full min-w-0 max-w-2xl">
        <FluidInkRibbon flowSpeed={values.flowSpeed} swirl={values.swirl} />
      </div>
    </main>
  )
}
