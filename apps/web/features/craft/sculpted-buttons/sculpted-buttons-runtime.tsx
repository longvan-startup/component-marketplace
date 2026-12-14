'use client'

import { useEffect, useRef, useState } from 'react'
import { DEMO_CHANNEL, DEMO_PROTOCOL_VERSION, parseDemoMessage } from '../../demo/demo-bridge'
import { useDemoAutoplay } from '../../demo/use-demo-autoplay'
import { SculptedButtons } from './sculpted-buttons'

export function SculptedButtonsRuntime() {
  const [values, setValues] = useState({ magnetic: 10, travel: 4 })
  const sceneRef = useRef<HTMLElement>(null)

  useDemoAutoplay({
    everyMs: 1650,
    step: (count) => {
      const root = sceneRef.current
      if (!root) return
      const slot = count % 3
      if (slot === 0) root.querySelector<HTMLButtonElement>('[data-sculpt-cnc]')?.click()
      else if (slot === 1) root.querySelector<HTMLButtonElement>('[data-sculpt-async]')?.click()
      else {
        const next = count % 6 === 2 ? 'light' : 'dark'
        root.querySelector<HTMLButtonElement>(`[data-btn-finish="${next}"]`)?.click()
      }
    },
  })

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== window.parent) return
      const msg = parseDemoMessage(event.data)
      if (msg?.type !== 'knobs') return
      setValues((cur) => ({
        magnetic: typeof msg.values.magnetic === 'number' ? msg.values.magnetic : cur.magnetic,
        travel: typeof msg.values.travel === 'number' ? msg.values.travel : cur.travel,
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
      <div className="w-full min-w-0 max-w-3xl">
        <SculptedButtons magnetic={values.magnetic} travel={values.travel} />
      </div>
    </main>
  )
}
