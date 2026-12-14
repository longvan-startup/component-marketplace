'use client'

import { useEffect, useRef, useState } from 'react'
import { DEMO_CHANNEL, DEMO_PROTOCOL_VERSION, parseDemoMessage } from '../../demo/demo-bridge'
import { useDemoAutoplay } from '../../demo/use-demo-autoplay'
import { KineticCommandVault } from './command-vault'

export function CommandVaultRuntime() {
  const [values, setValues] = useState({ scramble: 9, holdMs: 360 })
  const sceneRef = useRef<HTMLElement>(null)

  useDemoAutoplay({
    everyMs: 1200,
    step: (count) => {
      const root = sceneRef.current
      if (!root) return
      const tabs = root.querySelectorAll<HTMLButtonElement>('[data-pm-tab]')
      const holdBtn = root.querySelector<HTMLButtonElement>('[data-vault-hold]')
      const slot = count % 6
      if (slot < 4 && tabs.length) {
        holdBtn?.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }))
        tabs[(slot + 1) % tabs.length]?.click()
      } else if (slot === 4) {
        root.querySelector<HTMLButtonElement>('[data-vault-copy]')?.click()
      } else {
        holdBtn?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
      }
    },
    stop: () => {
      sceneRef.current
        ?.querySelector<HTMLButtonElement>('[data-vault-hold]')
        ?.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }))
    },
  })

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== window.parent) return
      const message = parseDemoMessage(event.data)
      if (message?.type !== 'knobs') return
      setValues((cur) => ({
        scramble:
          typeof message.values.scramble === 'number' ? message.values.scramble : cur.scramble,
        holdMs: typeof message.values.holdMs === 'number' ? message.values.holdMs : cur.holdMs,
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
    <main ref={sceneRef} className="grid min-h-screen place-items-center bg-[#0c0c0e] p-2.5 sm:p-8">
      <div className="w-full min-w-0 max-w-2xl">
        <KineticCommandVault scramble={values.scramble} holdMs={values.holdMs} />
      </div>
    </main>
  )
}
