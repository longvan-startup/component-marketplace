'use client'

/**
 * Embedded runtime host for /[lang]/runtime/showcase/[slug]. Syncs live
 * theme updates from DemoBench via RuntimeThemeProvider.
 */
import { useEffect } from 'react'
import { DEMO_CHANNEL, DEMO_PROTOCOL_VERSION } from '../../features/demo/demo-bridge'
import { useRuntimeTheme } from '../../features/demo/runtime-theme'
import { ComponentSceneRenderer } from './component-scene-renderer'

export function ShowcaseRuntimeHost({ slug }: { slug: string }) {
  const theme = useRuntimeTheme()

  useEffect(() => {
    if (window.parent !== window) {
      window.parent.postMessage(
        { source: DEMO_CHANNEL, version: DEMO_PROTOCOL_VERSION, type: 'ready' },
        '*',
      )
    }
  }, [])

  return (
    <main className="min-h-screen w-full min-w-0">
      <ComponentSceneRenderer slug={slug} theme={theme} />
    </main>
  )
}
