'use client'

import { useEffect, useRef, useState } from 'react'
import { DEMO_CHANNEL, DEMO_PROTOCOL_VERSION, parseDemoMessage } from '../../demo/demo-bridge'
import { useDemoAutoplay } from '../../demo/use-demo-autoplay'
import { StillPondRipple } from './still-pond-ripple'

export function StillPondRippleRuntime() {
  const [values, setValues] = useState({ damping: 97, refraction: 18 })
  const sceneRef = useRef<HTMLElement>(null)

  useDemoAutoplay({
    everyMs: 1250,
    step: () => {
      sceneRef.current?.querySelector<HTMLButtonElement>('[data-pond-drop]')?.click()
    },
  })

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== window.parent) return
      const msg = parseDemoMessage(event.data)
      if (msg?.type !== 'knobs') return
      setValues((cur) => ({
        damping: typeof msg.values.damping === 'number' ? msg.values.damping : cur.damping,
        refraction:
          typeof msg.values.refraction === 'number' ? msg.values.refraction : cur.refraction,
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
    <main ref={sceneRef} className="grid min-h-screen place-items-center bg-[#050a0f] p-2.5 sm:p-8">
      <div className="w-full min-w-0 max-w-2xl">
        <StillPondRipple damping={values.damping} refraction={values.refraction} />
      </div>
    </main>
  )
}
