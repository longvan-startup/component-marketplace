'use client'

import { type MouseEvent, type RefObject, useState } from 'react'
import type { ApiMode, CatalogItem } from '../../../features/catalog/catalog-source'
import type { DemoManifest, DemoValues } from '../../../features/demo/demo-manifest'
import { useLocale, useMessages } from '../../../i18n/client'
import { localizedDemoSrc } from '../../../i18n/config'
import { IconButton } from '../../ui/icon-button'
import { DemoCodePanel } from './demo-code-panel'
import { KnobControls } from './knob-controls'

type BenchView = 'preview' | 'code'

export function DemoBenchContent({
  demo,
  item,
  sourceMode,
  values,
  showFrame,
  dialogRef,
  contentRef,
  closeRef,
  frameRef,
  onChange,
  onClose,
  onBackdropClick,
}: {
  demo: DemoManifest
  item: CatalogItem
  sourceMode: ApiMode
  values: DemoValues
  showFrame: boolean
  dialogRef: RefObject<HTMLDialogElement | null>
  contentRef: RefObject<HTMLDivElement | null>
  closeRef: RefObject<HTMLButtonElement | null>
  frameRef: RefObject<HTMLIFrameElement | null>
  onChange: (key: string, value: number | string) => void
  onClose: () => void
  onBackdropClick: (
    event: Pick<MouseEvent<HTMLDialogElement>, 'target' | 'currentTarget' | 'clientX' | 'clientY'>,
  ) => void
}) {
  const [view, setView] = useState<BenchView>('preview')
  const { frameTitle, popup: m, runtime } = useMessages().demo
  const locale = useLocale()
  const frameSrc =
    demo.slug === 'glass-bubble'
      ? `${demo.src}?${new URLSearchParams({
          lang: locale,
          title: frameTitle(item.name),
          label: runtime.glassBubbleLabel,
          instructions: runtime.glassBubbleInstructions,
          reset: runtime.glassBubbleReset,
          position: runtime.glassBubblePositionTemplate,
        })}`
      : localizedDemoSrc(demo.src, locale)
  const knobs =
    demo.slug === 'glass-bubble'
      ? demo.knobs.map((knob) => ({
          ...knob,
          label:
            m.glassBubbleKnobLabels[knob.key as keyof typeof m.glassBubbleKnobLabels] ?? knob.label,
        }))
      : demo.knobs

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: Escape closes the native dialog; this click only handles the backdrop
    <dialog
      ref={dialogRef}
      aria-labelledby="demo-bench-title"
      onClick={onBackdropClick}
      className="m-auto h-[min(820px,calc(100dvh-16px))] w-[min(1240px,calc(100vw-16px))] overflow-hidden rounded-card bg-background p-0 text-foreground shadow-xl backdrop:bg-stage/60"
    >
      <div ref={contentRef} className="flex h-full min-h-0 flex-col overflow-hidden">
        <header className="grid shrink-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 border-b border-border px-3 py-2 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:px-5">
          <div className="flex min-w-0 items-baseline gap-2">
            <h2 id="demo-bench-title" className="truncate text-base font-semibold tracking-tight">
              {item.name}
            </h2>
            <span className="shrink-0 font-mono text-xs text-muted-foreground">
              v{item.latestVersion}
            </span>
          </div>
          {demo.guide ? (
            <fieldset className="col-start-1 row-start-2 flex min-w-0 w-full gap-1 rounded-badge bg-muted p-1 sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:w-auto">
              <legend className="sr-only">{m.chooseView}</legend>
              <button
                type="button"
                aria-pressed={view === 'preview'}
                onClick={() => setView('preview')}
                className={`min-h-11 flex-1 rounded-badge px-4 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-none ${
                  view === 'preview' ? 'bg-card text-foreground' : 'text-muted-foreground'
                }`}
              >
                {m.preview}
              </button>
              <button
                type="button"
                aria-pressed={view === 'code'}
                onClick={() => setView('code')}
                className={`min-h-11 flex-1 rounded-badge px-4 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-none ${
                  view === 'code' ? 'bg-card text-foreground' : 'text-muted-foreground'
                }`}
              >
                {m.code}
              </button>
            </fieldset>
          ) : null}
          <IconButton
            ref={closeRef}
            label={m.close}
            onClick={onClose}
            className={`col-start-2 row-start-1 sm:col-start-3 ${
              demo.guide ? 'row-start-2 sm:row-start-1' : ''
            }`}
          >
            <svg
              aria-hidden="true"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </IconButton>
        </header>

        <div className="min-h-0 flex-1">
          {view === 'code' && demo.guide ? (
            <DemoCodePanel item={item} guide={demo.guide} sourceMode={sourceMode} />
          ) : (
            // Stack the preview and controls on phones, and scroll on short viewports instead of clipping either pane.
            <div className="grid h-full min-h-0 overflow-y-auto grid-rows-[minmax(180px,1fr)_minmax(140px,0.8fr)] md:overflow-y-hidden md:grid-cols-[minmax(0,1fr)_320px] md:grid-rows-1">
              <section aria-label={m.previewLabel} className="flex min-h-0 flex-col bg-zinc-950">
                {showFrame ? (
                  <iframe
                    ref={frameRef}
                    src={frameSrc}
                    title={frameTitle(item.name)}
                    sandbox="allow-scripts"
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

              <aside className="min-h-0 overflow-y-auto border-t border-border bg-card p-4 sm:p-5 md:border-l md:border-t-0">
                <h3 className="text-sm font-semibold">{m.tune}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.summary}</p>
                {demo.knobs.length > 0 ? (
                  <div className="mt-5 border-t border-border pt-5">
                    <KnobControls knobs={knobs} values={values} onChange={onChange} />
                  </div>
                ) : (
                  <p className="mt-5 border-t border-border pt-5 text-sm text-muted-foreground">
                    {m.noKnobs}
                  </p>
                )}
              </aside>
            </div>
          )}
        </div>
      </div>
    </dialog>
  )
}
