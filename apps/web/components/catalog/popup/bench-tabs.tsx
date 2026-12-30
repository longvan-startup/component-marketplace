'use client'

import { tweenTo } from '@marketplace/web-kit/lib/gsap'
/* The switch in the popup header: play by itself, try it by hand, or read the code.
   Uses a GSAP sliding pill thumb synced via ResizeObserver so it positions cleanly
   as soon as the surrounding <dialog> opens via showModal(). */
import { useCallback, useEffect, useRef } from 'react'
import { useMessages } from '../../../i18n/client'

export type BenchView = 'animate' | 'preview' | 'in-page' | 'code'

export function BenchTabs({
  view,
  hasInPage = false,
  hasCode,
  onChange,
}: {
  view: BenchView
  hasInPage?: boolean
  hasCode: boolean
  onChange: (view: BenchView) => void
}) {
  const m = useMessages().demo.popup
  const fieldsetRef = useRef<HTMLFieldSetElement>(null)
  const thumbRef = useRef<HTMLSpanElement>(null)
  const placedRef = useRef(false)

  const tabs: { id: BenchView; text: string; label?: string }[] = [
    { id: 'animate', text: m.animate },
    { id: 'preview', text: m.preview },
    ...(hasInPage ? [{ id: 'in-page' as const, text: m.inPage }] : []),
    ...(hasCode ? [{ id: 'code' as const, text: '</>', label: m.code }] : []),
  ]

  const syncThumb = useCallback(
    (animate: boolean) => {
      const group = fieldsetRef.current
      const thumb = thumbRef.current
      if (!group || !thumb) return
      const activeBtn = group.querySelector<HTMLButtonElement>(`button[data-bench-tab="${view}"]`)
      if (!activeBtn || activeBtn.offsetWidth === 0) return
      const duration = animate && placedRef.current ? 0.24 : 0
      placedRef.current = true
      tweenTo(thumb, {
        x: activeBtn.offsetLeft - 4,
        width: activeBtn.offsetWidth,
        opacity: 1,
        duration,
        ease: 'power3.out',
      })
    },
    [view],
  )

  useEffect(() => {
    syncThumb(true)
    const group = fieldsetRef.current
    if (!group || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => syncThumb(false))
    observer.observe(group)
    return () => observer.disconnect()
  }, [syncThumb])

  return (
    <fieldset
      ref={fieldsetRef}
      className="relative flex gap-1 rounded-badge border border-border/80 bg-muted/80 p-1"
    >
      <legend className="sr-only">{m.chooseView}</legend>
      <span
        ref={thumbRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-1 left-1 rounded-badge border border-primary/25 bg-card opacity-0 shadow-sm"
      />
      {tabs.map((tab) => (
        <button
          key={tab.id}
          data-bench-tab={tab.id}
          type="button"
          aria-pressed={view === tab.id}
          aria-label={tab.label}
          title={tab.label}
          onClick={() => onChange(tab.id)}
          className={`relative z-10 min-h-8 whitespace-nowrap rounded-badge px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:min-h-9 sm:px-4 sm:text-sm ${
            tab.label ? 'font-mono' : ''
          } ${view === tab.id ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
        >
          {tab.text}
        </button>
      ))}
    </fieldset>
  )
}
