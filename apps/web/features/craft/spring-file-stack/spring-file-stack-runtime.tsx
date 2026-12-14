'use client'

/** Runtime entry for /runtime/spring-file-stack inside DemoBench sandboxed iframe. */
import { useEffect, useState } from 'react'
import { DEMO_CHANNEL, DEMO_PROTOCOL_VERSION, parseDemoMessage } from '../../demo/demo-bridge'
import { useDemoAutoplay } from '../../demo/use-demo-autoplay'
import { SpringFileStack } from './spring-file-stack'

export function SpringFileStackRuntime() {
  const [values, setValues] = useState({ stackSpread: 13, stackLift: 20 })
  const [tick, setTick] = useState(0)

  useDemoAutoplay({
    everyMs: 1750,
    step: (count) => {
      setTick(count + 1)
    },
  })

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== window.parent) return
      const msg = parseDemoMessage(event.data)
      if (msg?.type !== 'knobs') return
      setValues((cur) => ({
        stackSpread:
          typeof msg.values.stackSpread === 'number' ? msg.values.stackSpread : cur.stackSpread,
        stackLift: typeof msg.values.stackLift === 'number' ? msg.values.stackLift : cur.stackLift,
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
    <main className="grid min-h-screen w-full place-items-center bg-[#09090b] p-2.5 sm:p-6">
      <div className="w-full min-w-0 max-w-2xl">
        <SpringFileStack spread={values.stackSpread} lift={values.stackLift} autoplayTick={tick} />
      </div>
    </main>
  )
}
