'use client'

import { type ComponentType, useEffect, useState } from 'react'
import { DEMO_CHANNEL, DEMO_PROTOCOL_VERSION, parseDemoMessage } from '../demo/demo-bridge'
import { GENERATED_CRAFT_RUNTIME } from './generated/registry-index'

/** Generic DemoBench iframe host for components registered via `packages/registry`. */
export function CraftRuntimeHost({ slug }: { slug: string }) {
  const entry = GENERATED_CRAFT_RUNTIME[slug]
  const [values, setValues] = useState<Record<string, number | string>>(
    () => entry?.defaultProps ?? {},
  )
  const [Loaded, setLoaded] = useState<ComponentType<Record<string, unknown>> | null>(null)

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

  return (
    <main className="grid min-h-screen w-full min-w-0 place-items-center bg-[#0c0c0e] p-4 sm:p-8">
      <div className="w-full min-w-0 max-w-2xl">{Loaded ? <Loaded {...values} /> : null}</div>
    </main>
  )
}
