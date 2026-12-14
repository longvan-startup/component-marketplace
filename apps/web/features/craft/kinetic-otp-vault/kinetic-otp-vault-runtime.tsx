'use client'

import { useEffect, useRef, useState } from 'react'
import { DEMO_CHANNEL, DEMO_PROTOCOL_VERSION, parseDemoMessage } from '../../demo/demo-bridge'
import { useDemoAutoplay } from '../../demo/use-demo-autoplay'
import { KineticOtpVault } from './kinetic-otp-vault'

export function KineticOtpVaultRuntime() {
  const [values, setValues] = useState({ vaultSpeed: 100 })
  const sceneRef = useRef<HTMLElement>(null)

  useDemoAutoplay({
    everyMs: 2200,
    step: (count) => {
      const root = sceneRef.current
      if (!root) return
      if (count % 2 === 0) root.querySelector<HTMLButtonElement>('[data-otp-ok]')?.click()
      else root.querySelector<HTMLButtonElement>('[data-otp-err]')?.click()
    },
  })

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== window.parent) return
      const msg = parseDemoMessage(event.data)
      if (msg?.type !== 'knobs') return
      setValues((cur) => ({
        vaultSpeed:
          typeof msg.values.vaultSpeed === 'number' ? msg.values.vaultSpeed : cur.vaultSpeed,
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
    <main ref={sceneRef} className="grid min-h-screen place-items-center bg-[#0b0c11] p-2.5 sm:p-8">
      <div className="w-full min-w-0 max-w-2xl">
        <KineticOtpVault vaultSpeed={values.vaultSpeed} />
      </div>
    </main>
  )
}
