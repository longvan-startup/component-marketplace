'use client'

import { useEffect, useRef, useState } from 'react'
import { DEMO_CHANNEL, DEMO_PROTOCOL_VERSION, parseDemoMessage } from '../../demo/demo-bridge'
import { useDemoAutoplay } from '../../demo/use-demo-autoplay'
import { VinylSleevePlayer } from './vinyl-sleeve'

export function VinylSleeveRuntime() {
  const [values, setValues] = useState({ rpm: 33, lift: 24 })
  const sceneRef = useRef<HTMLElement>(null)

  useDemoAutoplay({
    everyMs: 3600,
    step: (count) => {
      const sleeves = sceneRef.current?.querySelectorAll<HTMLButtonElement>('[data-vinyl-sleeve]')
      if (sleeves?.length) sleeves[(count + 1) % sleeves.length]?.click()
    },
  })

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== window.parent) return
      const message = parseDemoMessage(event.data)
      if (message?.type !== 'knobs') return
      setValues((cur) => ({
        rpm: typeof message.values.rpm === 'number' ? message.values.rpm : cur.rpm,
        lift: typeof message.values.lift === 'number' ? message.values.lift : cur.lift,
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
    <main ref={sceneRef} className="grid min-h-screen place-items-center bg-[#ebe7dd] p-2.5 sm:p-8">
      <div className="w-full min-w-0 max-w-2xl">
        <VinylSleevePlayer rpm={values.rpm} lift={values.lift} />
      </div>
    </main>
  )
}
