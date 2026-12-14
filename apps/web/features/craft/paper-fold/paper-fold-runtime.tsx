'use client'

import { useEffect, useRef, useState } from 'react'
import { DEMO_CHANNEL, DEMO_PROTOCOL_VERSION, parseDemoMessage } from '../../demo/demo-bridge'
import { useDemoAutoplay } from '../../demo/use-demo-autoplay'
import { PaperFoldSheet } from './paper-fold'

const FOLD_SEQUENCE = ['closed', 'half', 'open', 'half'] as const

export function PaperFoldRuntime() {
  const [values, setValues] = useState({ shade: 34, stiffness: 16 })
  const sceneRef = useRef<HTMLElement>(null)

  useDemoAutoplay({
    everyMs: 1350,
    step: (count) => {
      const mode = FOLD_SEQUENCE[count % FOLD_SEQUENCE.length]
      sceneRef.current?.querySelector<HTMLButtonElement>(`[data-fold-mode="${mode}"]`)?.click()
    },
    stop: () =>
      sceneRef.current?.querySelector<HTMLButtonElement>('[data-fold-mode="open"]')?.click(),
  })

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== window.parent) return
      const message = parseDemoMessage(event.data)
      if (message?.type !== 'knobs') return
      setValues((cur) => ({
        shade: typeof message.values.shade === 'number' ? message.values.shade : cur.shade,
        stiffness:
          typeof message.values.stiffness === 'number' ? message.values.stiffness : cur.stiffness,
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
    <main ref={sceneRef} className="grid min-h-screen place-items-center bg-[#dad7cf] p-2.5 sm:p-8">
      <div className="w-full min-w-0 max-w-2xl">
        <PaperFoldSheet shade={values.shade} stiffness={values.stiffness} />
      </div>
    </main>
  )
}
