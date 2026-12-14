'use client'

import { useEffect, useRef, useState } from 'react'
import { DEMO_CHANNEL, DEMO_PROTOCOL_VERSION, parseDemoMessage } from '../../demo/demo-bridge'
import { useDemoAutoplay } from '../../demo/use-demo-autoplay'
import { GlyphMorphCube } from './glyph-morph-cube'

const MODES = ['symbols', 'numbers', 'binary'] as const

export function GlyphMorphCubeRuntime() {
  const [values, setValues] = useState({ morphRadius: 86, density: 11 })
  const sceneRef = useRef<HTMLElement>(null)

  useDemoAutoplay({
    everyMs: 110,
    step: (count) => {
      if (document.hidden) return
      const root = sceneRef.current
      const canvas = root?.querySelector('canvas')
      if (!root || !canvas) return
      if (count > 0 && count % 26 === 0) {
        const next = MODES[Math.floor(count / 26) % MODES.length]
        root.querySelector<HTMLButtonElement>(`[data-cube-mode="${next}"]`)?.click()
      }
      const rect = canvas.getBoundingClientRect()
      const t = count * 0.17
      canvas.dispatchEvent(
        new PointerEvent('pointermove', {
          bubbles: true,
          clientX: rect.left + rect.width * (0.5 + Math.cos(t) * 0.24),
          clientY: rect.top + rect.height * (0.5 + Math.sin(t * 1.4) * 0.22),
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
      const msg = parseDemoMessage(event.data)
      if (msg?.type !== 'knobs') return
      setValues((cur) => ({
        morphRadius:
          typeof msg.values.morphRadius === 'number' ? msg.values.morphRadius : cur.morphRadius,
        density: typeof msg.values.density === 'number' ? msg.values.density : cur.density,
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
    <main ref={sceneRef} className="grid min-h-screen place-items-center bg-[#0b0c10] p-2.5 sm:p-8">
      <div className="w-full min-w-0 max-w-2xl">
        <GlyphMorphCube morphRadius={values.morphRadius} density={values.density} />
      </div>
    </main>
  )
}
