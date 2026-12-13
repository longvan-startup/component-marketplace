'use client'

/* "Copy link" in the popup header: copies the catalog URL with this popup
   open (`/components?open=<slug>`), then shows a check for a moment. */
import { useEffect, useRef, useState } from 'react'
import type { CatalogItem } from '../../../features/catalog/catalog-source'
import { useMessages } from '../../../i18n/client'
import { componentShareUrl } from '../gallery/catalog-filter-state'
import { copyText } from './copy-text'

const RESET_MS = 2000

export function ShareLinkButton({ item }: { item: CatalogItem }) {
  const m = useMessages().catalog
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')
  const timerRef = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timerRef.current), [])

  const copy = async () => {
    const ok = await copyText(componentShareUrl(window.location.origin, item.slug))
    setStatus(ok ? 'copied' : 'failed')
    window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => setStatus('idle'), RESET_MS)
  }

  const label =
    status === 'copied' ? m.linkCopied : status === 'failed' ? m.copyLinkFailed : m.copyLink
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={m.copyLinkLabel(item.name)}
      className="group inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-badge border border-border bg-card px-3 text-xs font-semibold text-foreground transition-[border-color,background-color,transform] duration-200 hover:border-primary/60 hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96] sm:min-h-10 sm:px-3.5 sm:text-sm"
    >
      <svg
        width="15"
        height="15"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={`shrink-0 transition-transform duration-200 ${status === 'copied' ? 'scale-110 text-primary' : 'group-hover:-rotate-12'}`}
      >
        {status === 'copied' ? (
          <path d="m5 12 5 5 9-10" />
        ) : (
          <>
            <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" />
            <path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />
          </>
        )}
      </svg>
      <span aria-hidden="true" className="hidden sm:inline">
        {label}
      </span>
      <span aria-live="polite" className="sr-only">
        {status === 'idle' ? '' : label}
      </span>
    </button>
  )
}
