'use client'

import { useEffect, useState } from 'react'
import { useMessages } from '../../i18n/client'
import { GlassBubble } from '../glass-bubble/glass-bubble'
import { DEMO_CHANNEL, DEMO_PROTOCOL_VERSION, parseDemoMessage } from './demo-bridge'

export function GlassBubbleRuntime() {
  const m = useMessages().demo.runtime
  const [values, setValues] = useState({ size: 180, bend: 60, corner: 20 })

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== window.parent) return
      const message = parseDemoMessage(event.data)
      if (message?.type !== 'knobs') return
      setValues((current) => ({
        size: typeof message.values.size === 'number' ? message.values.size : current.size,
        bend: typeof message.values.bend === 'number' ? message.values.bend : current.bend,
        corner: typeof message.values.corner === 'number' ? message.values.corner : current.corner,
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
    <main className="grid min-h-screen place-items-center bg-background p-4 sm:p-8">
      <div className="w-full max-w-3xl">
        <GlassBubble
          image="/demo/image-accordion/violet-dunes.svg"
          size={values.size}
          bend={values.bend}
          corner={values.corner}
          label={m.glassBubbleLabel}
          instructions={m.glassBubbleInstructions}
          resetLabel={m.glassBubbleReset}
          formatPosition={m.glassBubblePosition}
        />
      </div>
    </main>
  )
}
