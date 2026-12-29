'use client'

/**
 * Seamless live widget mount for Showcase pages. Renders the actual Luva
 * component cleanly with zero debug borders or artificial wrapper badges so
 * the surrounding product page feels genuinely crafted.
 */
import { useLocale } from '@marketplace/web-kit/i18n/locale'
import { type ComponentType, useEffect, useState } from 'react'
import { useMessages } from '../../i18n/client'
import { GENERATED_CRAFT_RUNTIME } from '../craft/generated/registry-index'
import type { DemoTheme } from '../demo/demo-bridge'
import { LegacyShowcaseWidget } from './legacy-slot'

export function ShowcaseSlot({
  slug,
  theme,
  className = '',
}: {
  slug: string
  theme: DemoTheme
  className?: string
}) {
  const locale = useLocale()
  const m = useMessages().showcase
  const entry = GENERATED_CRAFT_RUNTIME[slug]
  const [Loaded, setLoaded] = useState<ComponentType<Record<string, unknown>> | null>(null)

  useEffect(() => {
    setLoaded(null)
    if (!entry) return
    let active = true
    void entry.loader().then((Comp) => {
      if (active) setLoaded(() => Comp)
    })
    return () => {
      active = false
    }
  }, [entry])

  const labels = entry?.labels?.[locale]

  return (
    <div data-showcase-slug={slug} className={`w-full min-w-0 ${className}`}>
      {entry ? (
        Loaded ? (
          <Loaded {...entry.defaultProps} theme={theme} {...(labels ? { labels } : {})} />
        ) : (
          <p
            role="status"
            className="flex min-h-48 items-center justify-center rounded-2xl text-xs text-muted-foreground"
          >
            {m.loadingWidget}
          </p>
        )
      ) : (
        <LegacyShowcaseWidget slug={slug} theme={theme} />
      )}
    </div>
  )
}
