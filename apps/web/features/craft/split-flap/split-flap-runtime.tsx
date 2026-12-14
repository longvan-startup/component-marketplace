'use client'

import { useEffect, useRef, useState } from 'react'
import { DEMO_CHANNEL, DEMO_PROTOCOL_VERSION, parseDemoMessage } from '../../demo/demo-bridge'
import { useDemoAutoplay } from '../../demo/use-demo-autoplay'
import { SplitFlapBoard } from './split-flap'

export function SplitFlapRuntime() {
  const [values, setValues] = useState({ flipMs: 75, cascade: 32 })
  const sceneRef = useRef<HTMLElement>(null)

  useDemoAutoplay({
    everyMs: 2500,
    step: (count) => {
      const presets = sceneRef.current?.querySelectorAll<HTMLButtonElement>(
        'button[data-flap-preset]',
      )
      if (presets?.length) presets[(count + 1) % presets.length]?.click()
    },
  })

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== window.parent) return
      const message = parseDemoMessage(event.data)
      if (message?.type !== 'knobs') return
      setValues((cur) => ({
        flipMs: typeof message.values.flipMs === 'number' ? message.values.flipMs : cur.flipMs,
        cascade: typeof message.values.cascade === 'number' ? message.values.cascade : cur.cascade,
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
    <main ref={sceneRef} className="grid min-h-screen place-items-center bg-[#121110] p-2.5 sm:p-8">
      <div className="w-full min-w-0 max-w-2xl">
        <SplitFlapBoard flipMs={values.flipMs} cascade={values.cascade} />
      </div>
    </main>
  )
}
