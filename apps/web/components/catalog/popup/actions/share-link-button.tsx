'use client'

/* "Copy link" in the popup header: copies the catalog URL with this popup
   open (`/components?open=<slug>`), then shows a
   check, or a cross when the browser refused, for a moment. */
import { useEffect, useRef, useState } from 'react'
import type { CatalogItem } from '../../../../features/catalog/catalog-source'
import { useMessages } from '../../../../i18n/client'
import { componentShareUrl } from '../../gallery/catalog-filter-state'
import { copyText } from '../copy-text'
import { BENCH_ACTION, BENCH_ACTION_IDLE } from './bench-action'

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
      title={label}
      className={`${BENCH_ACTION} ${
        status === 'copied'
          ? 'bg-card text-primary'
          : status === 'failed'
            ? 'bg-card text-danger'
            : BENCH_ACTION_IDLE
      }`}
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={`shrink-0 transition-transform duration-200 ${status === 'idle' ? 'group-hover:-rotate-12' : 'scale-110'}`}
      >
        {status === 'copied' ? (
          <path d="m5 12 5 5 9-10" />
        ) : status === 'failed' ? (
          <path d="M6 6l12 12M18 6 6 18" />
        ) : (
          <>
            <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" />
            <path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />
          </>
        )}
      </svg>
      <span aria-live="polite" className="sr-only">
        {status === 'idle' ? '' : label}
      </span>
    </button>
  )
}
