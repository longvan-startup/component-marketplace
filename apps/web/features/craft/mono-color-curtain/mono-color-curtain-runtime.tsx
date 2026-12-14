'use client'

import { useEffect, useRef, useState } from 'react'
import { DEMO_CHANNEL, DEMO_PROTOCOL_VERSION, parseDemoMessage } from '../../demo/demo-bridge'
import { useDemoAutoplay } from '../../demo/use-demo-autoplay'
import { MonoColorCurtain } from './mono-color-curtain'

const SNAPS = [15, 85, 50] as const

export function MonoColorCurtainRuntime() {
  const [values, setValues] = useState({ curtainPos: 50, contrast: 116 })
  const sceneRef = useRef<HTMLElement>(null)

  useDemoAutoplay({
    everyMs: 1800,
    step: (count) => {
      const next = SNAPS[count % SNAPS.length]
      sceneRef.current?.querySelector<HTMLButtonElement>(`[data-curtain-snap="${next}"]`)?.click()
    },
  })

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== window.parent) return
      const msg = parseDemoMessage(event.data)
      if (msg?.type !== 'knobs') return
      setValues((cur) => ({
        curtainPos:
          typeof msg.values.curtainPos === 'number' ? msg.values.curtainPos : cur.curtainPos,
        contrast: typeof msg.values.contrast === 'number' ? msg.values.contrast : cur.contrast,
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
    <main ref={sceneRef} className="grid min-h-screen place-items-center bg-[#0b0c10] p-2.5 sm:p-8">
      <div className="w-full min-w-0 max-w-2xl">
        <MonoColorCurtain initialPos={values.curtainPos} contrast={values.contrast} />
      </div>
    </main>
  )
}
