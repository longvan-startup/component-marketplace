'use client'

/**
 * Universal live widget slot for Showcase pages. Renders any Luva component by
 * slug (codegen registry or legacy craft) with theme synchronization and an
 * optional highlight badge when opened from that component's "In Page" tab.
 */
import { useLocale } from '@marketplace/web-kit/i18n/locale'
import { type ComponentType, useEffect, useRef, useState } from 'react'
import { useMessages } from '../../i18n/client'
import { GENERATED_CRAFT_RUNTIME } from '../craft/generated/registry-index'
import type { DemoTheme } from '../demo/demo-bridge'
import { LegacyShowcaseWidget } from './legacy-slot'

export function ShowcaseSlot({
  slug,
  theme,
  focused = false,
  heading,
  className = '',
}: {
  slug: string
  theme: DemoTheme
  focused?: boolean
  heading?: string
  className?: string
}) {
  const locale = useLocale()
  const m = useMessages().showcase
  const entry = GENERATED_CRAFT_RUNTIME[slug]
  const [Loaded, setLoaded] = useState<ComponentType<Record<string, unknown>> | null>(null)
  const slotRef = useRef<HTMLDivElement>(null)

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

  useEffect(() => {
    if (!focused || !slotRef.current) return
    slotRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [focused])

  const labels = entry?.labels?.[locale]
  const isLight = theme === 'light'

  return (
    <div
      ref={slotRef}
      data-showcase-slug={slug}
      className={`min-w-0 rounded-2xl border p-3.5 transition-colors sm:p-4 ${
        focused
          ? isLight
            ? 'border-violet-600/70 bg-violet-50/45 ring-2 ring-violet-500/25'
            : 'border-violet-400/70 bg-violet-950/20 ring-2 ring-violet-500/30'
          : isLight
            ? 'border-zinc-200 bg-white'
            : 'border-zinc-800/90 bg-zinc-900/55'
      } ${className}`}
    >
      {heading || focused ? (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          {heading ? (
            <h2
              className={`text-xs font-semibold uppercase tracking-wider ${
                isLight ? 'text-zinc-600' : 'text-zinc-400'
              }`}
            >
              {heading}
            </h2>
          ) : (
            <span />
          )}
          {focused ? (
            <span
              className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                isLight
                  ? 'bg-violet-600 text-white'
                  : 'bg-violet-500/20 text-violet-200 ring-1 ring-violet-400/40'
              }`}
            >
              {m.focusedBadge}
            </span>
          ) : null}
        </div>
      ) : null}

      <div className="w-full min-w-0">
        {entry ? (
          Loaded ? (
            <Loaded {...entry.defaultProps} theme={theme} {...(labels ? { labels } : {})} />
          ) : (
            <p
              role="status"
              className="flex min-h-48 items-center justify-center rounded-2xl border border-dashed border-border/70 text-xs text-muted-foreground"
            >
              {m.loadingWidget}
            </p>
          )
        ) : (
          <LegacyShowcaseWidget slug={slug} theme={theme} />
        )}
      </div>
    </div>
  )
}
