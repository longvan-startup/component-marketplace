'use client'

import { useEffect, useRef, useState } from 'react'
import { DEMO_CHANNEL, DEMO_PROTOCOL_VERSION, parseDemoMessage } from '../../demo/demo-bridge'
import { useDemoAutoplay } from '../../demo/use-demo-autoplay'
import { TactileVernierRuler } from './vernier-ruler'

export function VernierRulerRuntime() {
  const [values, setValues] = useState({ friction: 90, magnify: 14 })
  const sceneRef = useRef<HTMLElement>(null)

  useDemoAutoplay({
    everyMs: 1350,
    step: (count) => {
      const presets = sceneRef.current?.querySelectorAll<HTMLButtonElement>('[data-ruler-preset]')
      if (presets?.length) presets[(count + 2) % presets.length]?.click()
    },
  })

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== window.parent) return
      const message = parseDemoMessage(event.data)
      if (message?.type !== 'knobs') return
      setValues((cur) => ({
        friction:
          typeof message.values.friction === 'number' ? message.values.friction : cur.friction,
        magnify: typeof message.values.magnify === 'number' ? message.values.magnify : cur.magnify,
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
    <main ref={sceneRef} className="grid min-h-screen place-items-center bg-[#dfddd6] p-2.5 sm:p-8">
      <div className="w-full min-w-0 max-w-2xl">
        <TactileVernierRuler friction={values.friction} magnify={values.magnify} />
      </div>
    </main>
  )
}
