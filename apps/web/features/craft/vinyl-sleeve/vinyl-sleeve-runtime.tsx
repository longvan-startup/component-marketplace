'use client'

import { useEffect, useRef, useState } from 'react'
import { DEMO_CHANNEL, DEMO_PROTOCOL_VERSION, parseDemoMessage } from '../../demo/demo-bridge'
import { useRuntimeTheme } from '../../demo/runtime-theme'
import { useDemoAutoplay } from '../../demo/use-demo-autoplay'
import { VinylSleevePlayer } from './vinyl-sleeve'

export function VinylSleeveRuntime() {
  const theme = useRuntimeTheme()
  const [values, setValues] = useState({ rpm: 33, lift: 32 })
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

  const stageBg = theme === 'dark' ? 'bg-[#131211]' : 'bg-[#f3efe7]'
  return (
    <main
      ref={sceneRef}
      className={`grid min-h-screen place-items-center p-4 transition-colors duration-200 sm:p-8 ${stageBg}`}
    >
      <div className="w-full min-w-0 max-w-2xl">
        <VinylSleevePlayer rpm={values.rpm} lift={values.lift} theme={theme} />
      </div>
    </main>
  )
}
