'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { type StoneFlightAnimator, StoneSkip } from '../../components/catalog/stone-skip'
import { useMessages } from '../../i18n/client'
import { type GsapScopeApi, prefersReducedMotion, useGsapScope } from '../../lib/gsap'
import { DEMO_CHANNEL, DEMO_PROTOCOL_VERSION, parseDemoMessage } from './demo-bridge'

export function StoneSkipRuntime() {
  const m = useMessages().demo.runtime
  const sceneRef = useRef<HTMLDivElement>(null)
  const gsapRef = useRef<GsapScopeApi['gsap'] | null>(null)
  const [values, setValues] = useState({ power: 100, skips: 2 })

  useGsapScope(sceneRef, ({ gsap }) => {
    gsapRef.current = gsap
  })

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== window.parent) return
      const message = parseDemoMessage(event.data)
      if (message?.type !== 'knobs') return
      setValues((current) => ({
        power: typeof message.values.power === 'number' ? message.values.power : current.power,
        skips: typeof message.values.skips === 'number' ? message.values.skips : current.skips,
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

  const animateFlight: StoneFlightAnimator = useCallback((duration, onUpdate, onComplete) => {
    const gsap = gsapRef.current
    if (!gsap || prefersReducedMotion()) {
      onUpdate(1)
      onComplete()
      return () => {}
    }
    const ticker = { progress: 0 }
    const tween = gsap.to(ticker, {
      progress: 1,
      duration,
      ease: 'none',
      onUpdate: () => onUpdate(ticker.progress),
      onComplete,
    })
    return () => tween.kill()
  }, [])

  return (
    <main ref={sceneRef} className="grid min-h-screen place-items-center bg-zinc-950 p-4 sm:p-8">
      <div className="w-full max-w-4xl">
        <StoneSkip
          power={values.power}
          skips={values.skips}
          animateFlight={animateFlight}
          prompt={m.stonePrompt}
          throwLabel={m.stoneThrow}
          resetLabel={m.stoneReset}
        />
      </div>
    </main>
  )
}
