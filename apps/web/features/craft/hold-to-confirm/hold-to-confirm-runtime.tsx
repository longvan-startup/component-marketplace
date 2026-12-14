'use client'

/** Runtime entry for /runtime/hold-to-confirm inside DemoBench sandboxed iframe. */
import { useEffect, useState } from 'react'
import { DEMO_CHANNEL, DEMO_PROTOCOL_VERSION, parseDemoMessage } from '../../demo/demo-bridge'
import { useDemoAutoplay } from '../../demo/use-demo-autoplay'
import { HoldToConfirm } from './hold-to-confirm'

export function HoldToConfirmRuntime() {
  const [holdDuration, setHoldDuration] = useState(1200)
  const [phase, setPhase] = useState<'idle' | 'charge' | 'reset'>('idle')

  useDemoAutoplay({
    everyMs: 2200,
    step: (count) => {
      setPhase(count % 2 === 0 ? 'charge' : 'reset')
    },
  })

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== window.parent) return
      const msg = parseDemoMessage(event.data)
      if (msg?.type !== 'knobs') return
      if (typeof msg.values.holdDuration === 'number') {
        setHoldDuration(msg.values.holdDuration)
      }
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
      <div className="w-full min-w-0 max-w-xl">
        <HoldToConfirm holdDuration={holdDuration} autoplayPhase={phase} />
      </div>
    </main>
  )
}
