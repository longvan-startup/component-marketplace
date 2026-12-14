'use client'

import { useEffect, useRef, useState } from 'react'
import { DEMO_CHANNEL, DEMO_PROTOCOL_VERSION, parseDemoMessage } from '../../demo/demo-bridge'
import { useDemoAutoplay } from '../../demo/use-demo-autoplay'
import { TactileControls } from './tactile-controls'

const SWITCH_ORDER = ['braun', 'rocker', 'theme', 'breaker'] as const

export function TactileControlsRuntime() {
  const [values, setValues] = useState({ switchBounce: 16 })
  const sceneRef = useRef<HTMLElement>(null)

  useDemoAutoplay({
    everyMs: 1200,
    step: (count) => {
      const root = sceneRef.current
      if (!root) return
      const key = SWITCH_ORDER[count % SWITCH_ORDER.length]
      root.querySelector<HTMLButtonElement>(`[data-tactile-switch="${key}"]`)?.click()
    },
  })

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== window.parent) return
      const msg = parseDemoMessage(event.data)
      if (msg?.type !== 'knobs') return
      setValues((cur) => ({
        switchBounce:
          typeof msg.values.switchBounce === 'number' ? msg.values.switchBounce : cur.switchBounce,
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
    <main ref={sceneRef} className="grid min-h-screen place-items-center bg-[#0c0d11] p-2.5 sm:p-8">
      <div className="w-full min-w-0 max-w-2xl">
        <TactileControls switchBounce={values.switchBounce} />
      </div>
    </main>
  )
}
