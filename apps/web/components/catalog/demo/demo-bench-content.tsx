'use client'

/**
 * The popup's boxes, as separate panels over the backdrop: the demo (with its
 * tabs), the controls beside it and the details below. The dialog scrolls as a
 * whole. A component without a live demo gets the heading and details only.
 */
import type { MouseEvent, RefObject } from 'react'
import type { ApiMode, CatalogItem } from '../../../features/catalog/catalog-source'
import type { DemoManifest, DemoValues } from '../../../features/demo/demo-manifest'
import { useLocale, useMessages } from '../../../i18n/client'
import { localizedDemoSrc } from '../../../i18n/config'
import { IconButton } from '../../ui/icon-button'
import { IconClose } from '../../ui/icons'
import { BenchHeading } from '../popup/bench-heading'
import { BenchTabs, type BenchView } from '../popup/bench-tabs'
import { ComponentDetails } from '../popup/component-details'
import { DemoCodePanel } from './demo-code-panel'
import { KnobControls } from './knob-controls'

const BOX = 'rounded-3xl border border-border bg-card'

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
  onClose,
  onBackdropClick,
}: {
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
  onClose: () => void
  onBackdropClick: (
    event: Pick<MouseEvent<HTMLDialogElement>, 'target' | 'currentTarget' | 'clientX' | 'clientY'>,
  ) => void
}) {
  const { frameTitle, none, popup: m, runtime } = useMessages().demo
  const locale = useLocale()
  const frameSrc =
    demo?.slug === 'glass-bubble'
      ? `${demo.src}?${new URLSearchParams({
          lang: locale,
          title: frameTitle(item.name),
          label: runtime.glassBubbleLabel,
          instructions: runtime.glassBubbleInstructions,
          reset: runtime.glassBubbleReset,
          position: runtime.glassBubblePositionTemplate,
        })}`
      : demo
        ? localizedDemoSrc(demo.src, locale)
        : undefined
  const knobs =
    demo?.slug === 'glass-bubble'
      ? demo.knobs.map((knob) => ({
          ...knob,
          label:
            m.glassBubbleKnobLabels[knob.key as keyof typeof m.glassBubbleKnobLabels] ?? knob.label,
        }))
      : (demo?.knobs ?? [])
  const close = (
    <IconButton ref={closeRef} label={m.close} onClick={onClose}>
      <IconClose />
    </IconButton>
  )

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: Escape closes the native dialog; this click only handles the backdrop
    <dialog
      ref={dialogRef}
      aria-labelledby="demo-bench-title"
      onClick={onBackdropClick}
      /* no scrollbar: a click on it would count as a click outside the boxes */
      className={`m-auto max-h-[calc(100dvh-16px)] overflow-y-auto rounded-3xl bg-transparent p-0 text-foreground [scrollbar-width:none] backdrop:bg-stage/70 ${
        demo ? 'w-[min(1240px,calc(100vw-16px))]' : 'w-[min(520px,calc(100vw-16px))]'
      }`}
    >
      <div className="flex flex-col gap-3">
        {demo ? (
          <div className="grid gap-3 md:h-[min(640px,calc(100dvh-120px))] md:grid-cols-[minmax(0,1fr)_340px]">
            <div
              className={`${BOX} flex h-[min(520px,65dvh)] min-h-0 flex-col overflow-hidden md:h-auto`}
            >
              <div className="grid shrink-0 grid-cols-[2.75rem_1fr_2.75rem] items-center p-2">
                {close}
                <div className="justify-self-center">
                  <BenchTabs view={view} hasCode={Boolean(demo.guide)} onChange={onViewChange} />
                </div>
              </div>
              {view === 'code' && demo.guide ? (
                <div className="min-h-0 flex-1">
                  <DemoCodePanel item={item} guide={demo.guide} sourceMode={sourceMode} />
                </div>
              ) : (
                <section
                  aria-label={m.previewLabel}
                  className="mx-2 mb-2 flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl bg-zinc-950"
                >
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
              )}
            </div>

            <aside className={`${BOX} flex min-h-0 flex-col gap-5 overflow-y-auto p-5`}>
              <BenchHeading item={item} />
              {demo.knobs.length > 0 ? (
                <div className="flex flex-col gap-3 border-t border-border pt-5">
                  <h3 className="text-sm font-semibold">{m.tune}</h3>
                  <KnobControls knobs={knobs} values={values} onChange={onChange} />
                </div>
              ) : null}
            </aside>
          </div>
        ) : (
          <div className={`${BOX} flex items-start justify-between gap-3 p-5`}>
            <div className="flex flex-col gap-3">
              <BenchHeading item={item} />
              <p className="text-sm text-muted-foreground">{none}</p>
            </div>
            {close}
          </div>
        )}

        <div className={`${BOX} p-5 sm:p-6`}>
          <ComponentDetails item={item} />
        </div>
      </div>
    </dialog>
  )
}
