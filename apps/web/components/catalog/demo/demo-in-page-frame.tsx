'use client'

/**
 * Embedded mini-browser frame for the DemoBench "In Page" tab. Loads the
 * component's own tailored product page inside an isolated iframe synced with
 * stageTheme and offers a one-click jump to /[lang]/showcase/[slug].
 */
import { localizedDemoSrc } from '@marketplace/web-kit/i18n/config'
import { useLocale } from '@marketplace/web-kit/i18n/locale'
import Link from 'next/link'
import type { RefObject } from 'react'
import { type DemoTheme, demoFrameSandbox } from '../../../features/demo/demo-bridge'
import { getComponentScene } from '../../../features/showcase/component-scenes'
import { useMessages } from '../../../i18n/client'

export function DemoInPageFrame({
  slug,
  componentName,
  initialTheme,
  stageTheme,
  frameRef,
  onNavigateFullscreen,
}: {
  slug: string
  componentName: string
  initialTheme: DemoTheme
  stageTheme: DemoTheme
  frameRef: RefObject<HTMLIFrameElement | null>
  onNavigateFullscreen: () => void
}) {
  const locale = useLocale()
  const m = useMessages().showcase
  const scene = getComponentScene(slug)
  const title = m.scenes[slug]?.title ?? componentName
  const src = `${localizedDemoSrc(`/runtime/showcase/${slug}`, locale)}?theme=${initialTheme}`

  return (
    <section
      aria-label={title}
      className={`flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border shadow-inner transition-colors duration-200 ${
        stageTheme === 'light' ? 'border-black/10 bg-[#f3f2ed]' : 'border-white/10 bg-zinc-950'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/80 bg-card/95 px-3 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate rounded-md border border-border/80 bg-muted/70 px-2.5 py-1 font-mono text-[11px] text-muted-foreground">
            {scene.mockDomain}
          </span>
        </div>
        <Link
          href={`/showcase/${encodeURIComponent(slug)}`}
          onClick={onNavigateFullscreen}
          aria-label={m.openFullscreenLabel(componentName)}
          className="inline-flex min-h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-primary/40 bg-primary/10 px-3 text-xs font-semibold text-primary transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <path
              d="M9.5 2.5H13.5V6.5M13.5 2.5L8.5 7.5M6.5 13.5H2.5V9.5M2.5 13.5L7.5 8.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>{m.openFullscreen}</span>
        </Link>
      </div>
      <iframe
        ref={frameRef}
        src={src}
        title={title}
        allow="autoplay"
        sandbox={demoFrameSandbox()}
        className="h-full min-h-0 w-full flex-1 border-0"
      />
    </section>
  )
}
