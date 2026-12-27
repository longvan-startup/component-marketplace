'use client'

import { useLocale } from '@marketplace/web-kit/i18n/locale'
import { type ComponentType, useEffect, useState } from 'react'
import { DEMO_CHANNEL, DEMO_PROTOCOL_VERSION, parseDemoMessage } from '../demo/demo-bridge'
import { useRuntimeTheme } from '../demo/runtime-theme'
import { useDemoAutoplay } from '../demo/use-demo-autoplay'
import { GENERATED_CRAFT_RUNTIME } from './generated/registry-index'

const MAX_WIDTH_CLASS = {
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
} as const

/** Generic DemoBench iframe host for components registered via `packages/registry`. */
export function CraftRuntimeHost({ slug }: { slug: string }) {
  const locale = useLocale()
  const theme = useRuntimeTheme()
  const entry = GENERATED_CRAFT_RUNTIME[slug]
  const [values, setValues] = useState<Record<string, number | string>>(
    () => entry?.defaultProps ?? {},
  )
  const [autoplayTick, setAutoplayTick] = useState(0)
  const [Loaded, setLoaded] = useState<ComponentType<Record<string, unknown>> | null>(null)

  useDemoAutoplay({
    everyMs: entry?.autoplay?.everyMs ?? 60_000,
    step: (count) => {
      if (!entry?.autoplay) return
      setAutoplayTick(count + 1)
    },
    stop: () => {
      setAutoplayTick(0)
    },
  })

  useEffect(() => {
    if (!entry) return
    let active = true
    void entry.loader().then((Comp) => {
      if (active) setLoaded(() => Comp)
    })
    return () => {
      active = false
    }
  }, [entry])

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== window.parent) return
      const message = parseDemoMessage(event.data)
      if (message?.type !== 'knobs') return
      setValues((cur) => ({ ...cur, ...message.values }))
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

  const widthClass = MAX_WIDTH_CLASS[entry?.frame?.maxWidth ?? '2xl']
  const labels = entry?.labels?.[locale]

  return (
    <main className="grid min-h-screen w-full min-w-0 place-items-center bg-background p-2.5 transition-colors duration-200 sm:p-6">
      <div className={`w-full min-w-0 ${widthClass}`}>
        {Loaded ? (
          <Loaded
            {...values}
            theme={theme}
            {...(labels ? { labels } : {})}
            {...(entry?.autoplay ? { autoplayTick } : {})}
          />
        ) : null}
      </div>
    </main>
  )
}
