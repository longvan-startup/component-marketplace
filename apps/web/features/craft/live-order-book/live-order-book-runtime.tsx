'use client'

/** Runtime entry for /runtime/live-order-book inside DemoBench sandboxed iframe. */
import { useEffect, useState } from 'react'
import { DEMO_CHANNEL, DEMO_PROTOCOL_VERSION, parseDemoMessage } from '../../demo/demo-bridge'
import { useDemoAutoplay } from '../../demo/use-demo-autoplay'
import { LiveOrderBook } from './live-order-book'
import type { MarketPair } from './order-book-engine'

const AUTO_PAIRS: readonly MarketPair[] = ['LUVA', 'BTC', 'ETH']

export function LiveOrderBookRuntime() {
  const [values, setValues] = useState({ tickMs: 550, levels: 6 })
  const [autoPair, setAutoPair] = useState<MarketPair | null>(null)

  useDemoAutoplay({
    everyMs: 2800,
    step: (count) => {
      setAutoPair(AUTO_PAIRS[count % AUTO_PAIRS.length] ?? 'LUVA')
    },
  })

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== window.parent) return
      const msg = parseDemoMessage(event.data)
      if (msg?.type !== 'knobs') return
      setValues((cur) => ({
        tickMs: typeof msg.values.tickMs === 'number' ? msg.values.tickMs : cur.tickMs,
        levels: typeof msg.values.levels === 'number' ? msg.values.levels : cur.levels,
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
      <div className="w-full min-w-0 max-w-lg">
        <LiveOrderBook tickMs={values.tickMs} levels={values.levels} externalPair={autoPair} />
      </div>
    </main>
  )
}
