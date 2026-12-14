'use client'

import { useEffect, useRef, useState } from 'react'
import { DEMO_CHANNEL, DEMO_PROTOCOL_VERSION, parseDemoMessage } from '../../demo/demo-bridge'
import { useDemoAutoplay } from '../../demo/use-demo-autoplay'
import { MarketCandleChart } from './market-candle'

const TF_ORDER = ['1D', '1W', '1M', '1Y'] as const

export function MarketCandleRuntime() {
  const [values, setValues] = useState({ volatility: 50, candles: 42 })
  const sceneRef = useRef<HTMLElement>(null)

  useDemoAutoplay({
    everyMs: 140,
    step: (count) => {
      if (document.hidden) return
      const root = sceneRef.current
      const canvas = root?.querySelector('canvas')
      if (!root || !canvas) return
      const sweepLen = 28
      if (count > 0 && count % sweepLen === 0) {
        const tf = TF_ORDER[Math.floor(count / sweepLen) % TF_ORDER.length]
        root.querySelector<HTMLButtonElement>(`[data-market-tf="${tf}"]`)?.click()
      }
      const rect = canvas.getBoundingClientRect()
      const progress = (count % sweepLen) / (sweepLen - 1)
      const plotW = Math.max(80, rect.width - 66)
      canvas.dispatchEvent(
        new PointerEvent('pointermove', {
          bubbles: true,
          clientX: rect.left + 12 + progress * plotW,
          clientY: rect.top + rect.height * 0.45,
        }),
      )
    },
    stop: () => {
      sceneRef.current
        ?.querySelector('canvas')
        ?.dispatchEvent(
          new PointerEvent('pointerout', { bubbles: true, relatedTarget: document.body }),
        )
    },
  })

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== window.parent) return
      const message = parseDemoMessage(event.data)
      if (message?.type !== 'knobs') return
      setValues((cur) => ({
        volatility:
          typeof message.values.volatility === 'number'
            ? message.values.volatility
            : cur.volatility,
        candles: typeof message.values.candles === 'number' ? message.values.candles : cur.candles,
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
    <main ref={sceneRef} className="grid min-h-screen place-items-center bg-[#090a0d] p-2.5 sm:p-8">
      <div className="w-full min-w-0 max-w-2xl">
        <MarketCandleChart volatility={values.volatility} candles={values.candles} />
      </div>
    </main>
  )
}
