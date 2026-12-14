'use client'

import { useEffect, useRef, useState } from 'react'
import { DEMO_CHANNEL, DEMO_PROTOCOL_VERSION, parseDemoMessage } from '../../demo/demo-bridge'
import { useDemoAutoplay } from '../../demo/use-demo-autoplay'
import { MetallicIdentityCard } from './metallic-card'

const PRESET_ORDER = ['titanium', 'id', 'gold'] as const

export function MetallicCardRuntime() {
  const [values, setValues] = useState({ tilt: 15, sheen: 78 })
  const sceneRef = useRef<HTMLElement>(null)

  useDemoAutoplay({
    everyMs: 80,
    step: (count) => {
      if (document.hidden) return
      const root = sceneRef.current
      const stage = root?.querySelector<HTMLDivElement>('[data-card-stage]')
      if (!root || !stage) return
      const rect = stage.getBoundingClientRect()
      const t = count * 0.14
      const nx = 0.5 + Math.sin(t) * 0.44
      const ny = 0.5 + Math.sin(t * 2) * 0.34
      stage.dispatchEvent(
        new PointerEvent('pointermove', {
          bubbles: true,
          clientX: rect.left + nx * rect.width,
          clientY: rect.top + ny * rect.height,
        }),
      )
      const beat = count % 72
      const cvvBtn = root.querySelector<HTMLButtonElement>('[data-card-cvv]')
      if (beat === 28 || beat === 52) {
        cvvBtn?.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }))
        root.querySelector<HTMLButtonElement>('[data-card-flip]')?.click()
      } else if (beat === 36) {
        cvvBtn?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
      } else if (beat === 46) {
        cvvBtn?.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }))
      } else if (beat === 64) {
        const nextPreset = PRESET_ORDER[(Math.floor(count / 72) + 1) % PRESET_ORDER.length]
        root.querySelector<HTMLButtonElement>(`[data-card-preset="${nextPreset}"]`)?.click()
      }
    },
    stop: () => {
      const root = sceneRef.current
      root
        ?.querySelector<HTMLButtonElement>('[data-card-cvv]')
        ?.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }))
      root
        ?.querySelector<HTMLDivElement>('[data-card-stage]')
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
        tilt: typeof message.values.tilt === 'number' ? message.values.tilt : cur.tilt,
        sheen: typeof message.values.sheen === 'number' ? message.values.sheen : cur.sheen,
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
    <main ref={sceneRef} className="grid min-h-screen place-items-center bg-[#0d0e11] p-2.5 sm:p-8">
      <div className="w-full min-w-0 max-w-xl">
        <MetallicIdentityCard tilt={values.tilt} sheen={values.sheen} />
      </div>
    </main>
  )
}
