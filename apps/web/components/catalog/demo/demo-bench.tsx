'use client'

import {
  type GsapScopeApi,
  prefersReducedMotion,
  useGsapScope,
} from '@marketplace/web-kit/lib/gsap'
/**
 * The bench: opens a component's live demo large, with its knobs beside it.
 * Mounted only while open, so its iframe exists only when someone asks for it.
 * Built on the native <dialog>, which brings the focus trap, Esc to close and
 * focus return to the opener.
 */
import { type MouseEvent, type RefObject, useCallback, useEffect, useRef, useState } from 'react'
import { useSuspendAmbient } from '../../../features/audio/ambient-context'
import { isAudioDemoSlug } from '../../../features/audio/ambient-engine'
import type { ApiMode, CatalogItem } from '../../../features/catalog/catalog-source'
import type { DemoTheme } from '../../../features/demo/demo-bridge'
import {
  type DemoManifest,
  type DemoValues,
  defaultValues,
} from '../../../features/demo/demo-manifest'
import { getComponentScene } from '../../../features/showcase/component-scenes'
import type { BenchView } from '../popup/bench-tabs'
import { useBenchFrame } from '../popup/use-bench-frame'
import { DemoBenchContent } from './demo-bench-content'
import { CLOSE_S, EASE, OPEN_FALLBACK_MS, OPEN_S, originOffset } from './demo-motion'

export function ensureDemoDialogOpen(dialog: HTMLDialogElement | null): void {
  if (!dialog || dialog.open) return
  dialog.showModal()
}

export function shouldCloseForBackdropClick(
  event: Pick<MouseEvent<HTMLDialogElement>, 'target' | 'currentTarget' | 'clientX' | 'clientY'>,
  box: Pick<DOMRect, 'left' | 'right' | 'top' | 'bottom'> | null,
): boolean {
  if (!box || event.target !== event.currentTarget) return false
  return (
    event.clientX < box.left ||
    event.clientX > box.right ||
    event.clientY < box.top ||
    event.clientY > box.bottom
  )
}

export function DemoBench({
  demo,
  item,
  sourceMode,
  originRef,
  onSelectTag,
  onClose,
}: {
  /* null for a component without a live demo: the bench shows its details only */
  demo: DemoManifest | null
  item: CatalogItem
  sourceMode: ApiMode
  /* The card button that opened the bench; the bench animates from it. */
  originRef: RefObject<HTMLElement | null>
  onSelectTag?: (tag: string) => void
  onClose: () => void
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const frameRef = useRef<HTMLIFrameElement>(null)
  const [values, setValues] = useState<DemoValues>(() => defaultValues(demo?.knobs ?? []))
  const [showFrame, setShowFrame] = useState(false)
  const [view, setView] = useState<BenchView>('preview')
  const [stageTheme, setStageTheme] = useState<DemoTheme>(() =>
    typeof document !== 'undefined' && document.documentElement.dataset.theme === 'light'
      ? 'light'
      : 'dark',
  )
  const scene = getComponentScene(item.slug)
  useBenchFrame(frameRef, values, view === 'animate', stageTheme)
  useSuspendAmbient(
    Boolean(demo) &&
      ((isAudioDemoSlug(item.slug) && view !== 'code') ||
        (view === 'in-page' && Boolean(scene.hasAudio))),
    item.slug,
  )

  /* Declared before the GSAP hook, so the dialog is open when the hook runs. */
  useEffect(() => {
    /* Strict Mode can replay effects, so opening must be idempotent. Move focus
       from the iframe so Escape remains available. */
    const dialog = dialogRef.current
    if (!dialog) return
    ensureDemoDialogOpen(dialog)
    closeRef.current?.focus()
    /* With reduced motion the GSAP setup never runs, so show the demo now. */
    if (prefersReducedMotion()) setShowFrame(true)
  }, [])

  /* The GSAP setup runs once, after mount. The demo iframe loads only after the
     opening move ends, so the frame does not stall the animation. */
  const gsapRef = useRef<GsapScopeApi['gsap'] | null>(null)
  useGsapScope(dialogRef, ({ gsap }) => {
    gsapRef.current = gsap
    const dialog = dialogRef.current
    const origin = originRef.current?.getBoundingClientRect()
    if (!dialog || !origin) {
      setShowFrame(true)
      return
    }
    const from = originOffset(origin, dialog.getBoundingClientRect())
    gsap.fromTo(
      dialog,
      { x: from.x, y: from.y, scale: from.scale, opacity: 0.6 },
      {
        x: 0,
        y: 0,
        scale: 1,
        opacity: 1,
        duration: OPEN_S,
        ease: EASE,
        onComplete: () => setShowFrame(true),
      },
    )
    window.setTimeout(() => setShowFrame(true), OPEN_FALLBACK_MS)
  })

  /* Every way out goes through here, so the bench shrinks back into its card
     before the dialog closes. Esc (the native cancel) is intercepted for the
     same reason. */
  const closingRef = useRef(false)
  const requestClose = useCallback(() => {
    const dialog = dialogRef.current
    if (!dialog || closingRef.current) return
    closingRef.current = true
    const gsap = gsapRef.current
    const origin = originRef.current?.getBoundingClientRect()
    if (!gsap || !origin) {
      dialog.close()
      return
    }
    const to = originOffset(origin, dialog.getBoundingClientRect())
    gsap.to(dialog, {
      x: to.x,
      y: to.y,
      scale: to.scale,
      opacity: 0.6,
      duration: CLOSE_S,
      ease: EASE,
      onComplete: () => dialog.close(),
    })
  }, [originRef])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    const onCancel = (event: Event) => {
      event.preventDefault()
      requestClose()
    }
    dialog.addEventListener('cancel', onCancel)
    return () => dialog.removeEventListener('cancel', onCancel)
  }, [requestClose])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.addEventListener('close', onClose)
    return () => dialog.removeEventListener('close', onClose)
  }, [onClose])

  const handleChange = (key: string, value: number | string) => {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  const defaults = defaultValues(demo?.knobs ?? [])
  const isDirty = (demo?.knobs ?? []).some((knob) => values[knob.key] !== defaults[knob.key])
  const handleReset = () => setValues(defaults)

  /* Keep clicks on panels, gaps and keyboard-activated controls inside the popup. */
  const handleBackdropClick = (
    event: Pick<MouseEvent<HTMLDialogElement>, 'target' | 'currentTarget' | 'clientX' | 'clientY'>,
  ) => {
    const box = dialogRef.current?.getBoundingClientRect()
    if (shouldCloseForBackdropClick(event, box ?? null)) requestClose()
  }

  return (
    <DemoBenchContent
      demo={demo}
      item={item}
      sourceMode={sourceMode}
      values={values}
      view={view}
      onViewChange={setView}
      showFrame={showFrame}
      dialogRef={dialogRef}
      closeRef={closeRef}
      frameRef={frameRef}
      onChange={handleChange}
      onReset={handleReset}
      isDirty={isDirty}
      stageTheme={stageTheme}
      onToggleTheme={() => setStageTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
      onSelectTag={onSelectTag}
      onClose={requestClose}
      onBackdropClick={handleBackdropClick}
    />
  )
}
