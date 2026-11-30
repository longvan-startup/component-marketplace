'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { type StoneFlightAnimator, StoneSkip } from '../../components/catalog/stone-skip'
import { useMessages } from '../../i18n/client'
import { type GsapScopeApi, prefersReducedMotion, useGsapScope } from '../../lib/gsap'
import { DEMO_CHANNEL, DEMO_PROTOCOL_VERSION, parseDemoMessage } from './demo-bridge'
import { useDemoAutoplay } from './use-demo-autoplay'

export function StoneSkipRuntime() {
  const m = useMessages().demo.runtime
  const sceneRef = useRef<HTMLDivElement>(null)
  const gsapRef = useRef<GsapScopeApi['gsap'] | null>(null)
  const [values, setValues] = useState({ power: 100, skips: 2 })

  useGsapScope(sceneRef, ({ gsap }) => {
    gsapRef.current = gsap
  })

  /* the throw button is disabled while the stone flies, so a click then is ignored */
  useDemoAutoplay({
    everyMs: 2800,
    step: () =>
      sceneRef.current?.querySelector<HTMLButtonElement>('.luva-stone-skip__throw')?.click(),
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
      {/* as wide as the frame's height allows, so the throw button stays in view */}
      <div className="w-full max-w-[min(56rem,calc((100svh-11rem)*1.5))]">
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
