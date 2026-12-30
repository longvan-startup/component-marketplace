'use client'

/**
 * Fullscreen per-component live showcase shell for /[lang]/showcase/[slug].
 * Keeps the toolbar to one slim row: back to catalog, component name + source
 * jump, prev/next component scene navigation, and stage Light/Dark toggle.
 */
import { IconChevronLeft, IconChevronRight } from '@marketplace/web-kit/ui/icons'
import Link from 'next/link'
import { useState } from 'react'
import { useSuspendAmbient } from '../../features/audio/ambient-context'
import type { DemoTheme } from '../../features/demo/demo-bridge'
import {
  getAdjacentShowcaseSlugs,
  getComponentScene,
} from '../../features/showcase/component-scenes'
import { useMessages } from '../../i18n/client'
import { StageThemeButton } from '../catalog/popup/actions/stage-theme-button'
import { ComponentSceneRenderer } from './component-scene-renderer'

export function ShowcaseFullscreenShell({
  slug,
  componentName,
  accessTier,
}: {
  slug: string
  componentName: string
  accessTier: 'free' | 'pro'
}) {
  const m = useMessages().showcase
  const catalogCopy = useMessages().catalog
  const scene = getComponentScene(slug)
  const { prev, next } = getAdjacentShowcaseSlugs(slug)
  const [stageTheme, setStageTheme] = useState<DemoTheme>(() =>
    typeof document !== 'undefined' && document.documentElement.dataset.theme === 'light'
      ? 'light'
      : 'dark',
  )

  useSuspendAmbient(Boolean(scene.hasAudio), `showcase-${slug}`)

  return (
    <section className="relative left-1/2 flex w-[min(1440px,calc(100vw-2rem))] -translate-x-1/2 flex-col gap-5 pb-10 sm:w-[min(1440px,calc(100vw-4rem))]">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/80 bg-card px-3.5 py-2.5 shadow-xs sm:px-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/components"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-border/80 bg-background px-3 text-xs font-semibold text-foreground transition-colors hover:border-primary/45 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <IconChevronLeft className="h-4 w-4" />
            <span>{m.backToCatalog}</span>
          </Link>

          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-foreground">{componentName}</span>
            <span
              className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                accessTier === 'pro'
                  ? 'bg-primary/15 text-primary'
                  : 'bg-muted text-muted-foreground'
              }`}
            >
              {accessTier === 'pro' ? catalogCopy.tierPro : catalogCopy.tierFree}
            </span>
          </div>

          <Link
            href={`/components?open=${encodeURIComponent(slug)}`}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-primary/35 bg-primary/10 px-3 text-xs font-semibold text-primary transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="font-mono">&lt;/&gt;</span>
            <span>{m.openSource}</span>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden rounded-md border border-border/80 bg-muted/60 px-2.5 py-1 font-mono text-[11px] text-muted-foreground lg:inline-flex">
            {scene.mockDomain}
          </span>

          <div className="inline-flex items-center gap-1 rounded-xl border border-border/80 bg-muted/60 p-1">
            <Link
              href={`/showcase/${prev}`}
              aria-label={m.prevScene}
              title={m.prevScene}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
            >
              <IconChevronLeft className="h-4 w-4" />
            </Link>
            <Link
              href={`/showcase/${next}`}
              aria-label={m.nextScene}
              title={m.nextScene}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
            >
              <IconChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="flex rounded-badge border border-border/80 bg-muted/80 p-1">
            <StageThemeButton
              theme={stageTheme}
              onToggle={() => setStageTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            />
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-[24px] border border-border/80 shadow-lg">
        <ComponentSceneRenderer slug={slug} componentName={componentName} theme={stageTheme} />
      </div>

      <p className="text-center text-xs text-muted-foreground">{m.previewNotice}</p>
    </section>
  )
}
