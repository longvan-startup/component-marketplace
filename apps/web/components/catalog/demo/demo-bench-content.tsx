'use client'

import { localizedDemoSrc } from '@marketplace/web-kit/i18n/config'
import { useLocale } from '@marketplace/web-kit/i18n/locale'
import { IconButton } from '@marketplace/web-kit/ui/icon-button'
import { IconClose } from '@marketplace/web-kit/ui/icons'
/** Studio modal popup chrome, split preview/code + tuning sidebar, and details footer. */
import { type MouseEvent, type RefObject, useRef } from 'react'
import type { ApiMode, CatalogItem } from '../../../features/catalog/catalog-source'
import { type DemoTheme, demoFrameSandbox } from '../../../features/demo/demo-bridge'
import {
  type DemoManifest,
  type DemoValues,
  localizeKnobs,
} from '../../../features/demo/demo-manifest'
import { useMessages } from '../../../i18n/client'
import { BenchActions } from '../popup/actions/bench-actions'
import { BenchHeading } from '../popup/bench-heading'
import { BenchTabs, type BenchView } from '../popup/bench-tabs'
import { ComponentDetails } from '../popup/component-details'
import { DeprecationNotice } from '../popup/deprecation-notice'
import { DemoCodePanel } from './demo-code-panel'
import { DemoInPageFrame } from './demo-in-page-frame'
import { KnobControls } from './knob-controls'

interface DemoBenchContentProps {
  demo: DemoManifest | null
  item: CatalogItem
  sourceMode: ApiMode
  values: DemoValues
  view: BenchView
  onViewChange: (view: BenchView) => void
  showFrame: boolean
  dialogRef: RefObject<HTMLDialogElement | null>
  closeRef: RefObject<HTMLButtonElement | null>
  frameRef: RefObject<HTMLIFrameElement | null>
  onChange: (key: string, value: number | string) => void
  onReset?: () => void
  isDirty?: boolean
  stageTheme?: DemoTheme
  onToggleTheme?: () => void
  onSelectTag?: (tag: string) => void
  onClose: () => void
  onBackdropClick: (
    event: Pick<MouseEvent<HTMLDialogElement>, 'target' | 'currentTarget' | 'clientX' | 'clientY'>,
  ) => void
}

export function DemoBenchContent({
  demo,
  item,
  sourceMode,
  values,
  view,
  onViewChange,
  showFrame,
  dialogRef,
  closeRef,
  frameRef,
  onChange,
  onReset,
  isDirty = false,
  stageTheme = 'dark',
  onToggleTheme,
  onSelectTag,
  onClose,
  onBackdropClick,
}: DemoBenchContentProps) {
  const messages = useMessages()
  const { frameTitle, none, popup: m, runtime } = messages.demo
  const locale = useLocale()
  const initialThemeRef = useRef(stageTheme)
  const summary = messages.catalog.componentCopy[item.slug]?.summary ?? item.summary
  const frameSrc =
    demo?.slug === 'glass-bubble'
      ? `${demo.src}?${new URLSearchParams({
          lang: locale,
          theme: initialThemeRef.current,
          title: frameTitle(item.name),
          label: runtime.glassBubbleLabel,
          instructions: runtime.glassBubbleInstructions,
          reset: runtime.glassBubbleReset,
          position: runtime.glassBubblePositionTemplate,
        })}`
      : demo
        ? `${localizedDemoSrc(demo.src, locale)}?theme=${initialThemeRef.current}`
        : undefined
  const inPageActive = view === 'in-page' && Boolean(demo)
  const knobs = demo ? localizeKnobs(demo.knobs, m.knobLabels, m.knobOptions) : []

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: Escape closes the native dialog; this click only handles the backdrop
    <dialog
      ref={dialogRef}
      aria-labelledby="demo-bench-title"
      onClick={onBackdropClick}
      className={`m-auto max-h-[calc(100dvh-20px)] overflow-y-auto rounded-[28px] bg-transparent p-0 text-foreground [scrollbar-width:none] backdrop:bg-stage/80 backdrop:backdrop-blur-md ${
        demo ? 'w-[min(1240px,calc(100vw-20px))]' : 'w-[min(600px,calc(100vw-20px))]'
      }`}
    >
      <div className="flex flex-col overflow-hidden rounded-[28px] border border-primary/30 bg-card shadow-[0_32px_90px_rgba(0,0,0,0.6),0_0_0_1px_color-mix(in_srgb,var(--color-violet-500)_18%,transparent)]">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-2.5 border-b border-border bg-card/95 px-3.5 py-3 sm:px-5">
          <div className="flex w-full items-start justify-between gap-2 md:contents">
            <div className="min-w-0 flex-1 md:order-1">
              <BenchHeading item={item} showSummary={false} />
            </div>
            <div className="shrink-0 md:order-4">
              <IconButton ref={closeRef} label={m.close} onClick={onClose}>
                <IconClose />
              </IconButton>
            </div>
          </div>
          {demo ? (
            <div className="order-3 flex w-full justify-center md:order-2 md:w-auto">
              <BenchTabs
                view={view}
                hasInPage
                hasCode={Boolean(demo.guide)}
                onChange={onViewChange}
              />
            </div>
          ) : null}
          <div className="order-2 flex w-full items-center justify-start gap-2 md:order-3 md:w-auto">
            <BenchActions
              item={item}
              stageTheme={stageTheme}
              onToggleTheme={demo ? onToggleTheme : undefined}
            />
          </div>
        </div>

        <DeprecationNotice item={item} />
        {/* Main workbench body */}
        {demo ? (
          <div
            className={`grid md:h-[min(600px,calc(100dvh-220px))] ${
              inPageActive ? 'grid-cols-1' : 'md:grid-cols-[minmax(0,1fr)_340px]'
            }`}
          >
            <div
              className={`flex h-[min(500px,62dvh)] min-h-0 flex-col bg-background/40 p-3 sm:p-4 md:h-auto ${
                inPageActive ? '' : 'md:border-r md:border-border'
              }`}
            >
              {inPageActive ? (
                <DemoInPageFrame
                  slug={item.slug}
                  componentName={item.name}
                  initialTheme={initialThemeRef.current}
                  stageTheme={stageTheme}
                  frameRef={frameRef}
                  onNavigateFullscreen={onClose}
                />
              ) : view === 'code' && demo.guide ? (
                <div className="min-h-0 flex-1 overflow-hidden rounded-2xl border border-border bg-card">
                  <DemoCodePanel item={item} guide={demo.guide} sourceMode={sourceMode} />
                </div>
              ) : (
                <section
                  aria-label={m.previewLabel}
                  className={`flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border shadow-inner transition-colors duration-200 ${
                    stageTheme === 'light'
                      ? 'border-black/10 bg-[#f3f2ed]'
                      : 'border-white/10 bg-zinc-950'
                  }`}
                >
                  {showFrame ? (
                    <iframe
                      ref={frameRef}
                      src={frameSrc}
                      title={frameTitle(item.name)}
                      allow="autoplay"
                      sandbox={demoFrameSandbox()}
                      className="h-full min-h-0 w-full flex-1 border-0"
                    />
                  ) : (
                    <p
                      role="status"
                      className="flex h-full items-center justify-center text-sm text-white/80"
                    >
                      {m.loadingPreview}
                    </p>
                  )}
                </section>
              )}
            </div>

            {!inPageActive ? (
              <aside className="flex min-h-0 flex-col gap-5 overflow-y-auto border-t border-border bg-muted/20 p-4 sm:p-5 md:border-t-0">
                <p className="text-sm leading-6 text-muted-foreground">{summary}</p>
                {knobs.length > 0 ? (
                  <div className="flex flex-col gap-3.5 border-t border-border/80 pt-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        {m.tune}
                      </h3>
                      {isDirty && onReset ? (
                        <button
                          type="button"
                          onClick={onReset}
                          className="rounded-badge border border-border bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]"
                        >
                          {m.resetKnobs}
                        </button>
                      ) : null}
                    </div>
                    <KnobControls knobs={knobs} values={values} onChange={onChange} />
                  </div>
                ) : null}
              </aside>
            ) : null}
          </div>
        ) : (
          <div className="flex flex-col gap-2 bg-muted/15 px-5 py-6 sm:px-6">
            <p className="text-sm leading-6 text-foreground/90">{summary}</p>
            <p className="text-xs text-muted-foreground">{none}</p>
          </div>
        )}

        {/* Integrated details footer band */}
        <div className="border-t border-border bg-muted/15 px-5 py-4 sm:px-6">
          <ComponentDetails item={item} onSelectTag={onSelectTag} />
        </div>
      </div>
    </dialog>
  )
}
