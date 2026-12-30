'use client'

/**
 * Compact domain selector popover for the /components toolbar. Keeps the
 * catalog header to a single clean row that scales cleanly from 5 to 20+
 * domains and mirrors the same interaction pattern on mobile apps.
 */
import { IconClose } from '@marketplace/web-kit/ui/icons'
import { useEffect, useId, useRef, useState } from 'react'
import {
  CATALOG_COLLECTIONS,
  type CollectionCounts,
  type CollectionId,
} from '../../../features/catalog/catalog-collections'
import { useMessages } from '../../../i18n/client'

export function CatalogDomainMenu({
  activeCollection,
  counts,
  activeTag,
  onSelectCollection,
  onClearTag,
}: {
  activeCollection?: CollectionId
  counts: CollectionCounts
  activeTag?: string
  onSelectCollection: (collection?: CollectionId) => void
  onClearTag: () => void
}) {
  const m = useMessages().catalog
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const menuId = useId()
  const normalizedTag = activeTag?.trim().toLowerCase()

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const triggerLabel = activeCollection ? m.collections[activeCollection] : m.allCollections

  return (
    <div ref={containerRef} className="relative flex flex-wrap items-center gap-2">
      {normalizedTag ? (
        <button
          type="button"
          data-tag-chip={normalizedTag}
          aria-label={m.clearTag}
          onClick={onClearTag}
          className="inline-flex min-h-10 cursor-pointer items-center gap-1 rounded-xl border border-primary/35 bg-primary/10 px-3 font-mono text-xs font-medium text-primary transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span>#{normalizedTag}</span>
          <IconClose className="h-3.5 w-3.5" />
        </button>
      ) : null}

      <button
        type="button"
        data-domain-trigger=""
        aria-expanded={open}
        aria-controls={menuId}
        aria-haspopup="menu"
        aria-label={m.collectionFilterLabel}
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex min-h-10 cursor-pointer items-center gap-2 whitespace-nowrap rounded-2xl border px-3.5 text-xs font-semibold shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm ${
          activeCollection
            ? 'border-primary/45 bg-primary/10 text-primary'
            : 'border-border/80 bg-card text-foreground hover:border-border'
        }`}
      >
        <span>{triggerLabel}</span>
        {activeCollection ? (
          <span className="rounded-md bg-primary/15 px-1.5 py-0.5 font-mono text-[11px] tabular-nums">
            {counts[activeCollection]}
          </span>
        ) : null}
        <svg
          width="14"
          height="14"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
          className={`shrink-0 transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
        >
          <path
            d="M4 6L8 10L12 6"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open ? (
        <div
          id={menuId}
          role="menu"
          className="absolute right-0 top-[calc(100%+8px)] z-40 w-64 rounded-2xl border border-border bg-card p-1.5 shadow-xl"
        >
          <button
            type="button"
            role="menuitemradio"
            data-collection-chip="all"
            aria-checked={!activeCollection}
            onClick={() => {
              onSelectCollection(undefined)
              setOpen(false)
            }}
            className={`flex min-h-9 w-full cursor-pointer items-center justify-between rounded-xl px-3 text-left text-xs font-medium transition-colors ${
              !activeCollection
                ? 'bg-muted font-semibold text-foreground'
                : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
            }`}
          >
            <span>{m.allCollections}</span>
            <span className="font-mono text-[11px] tabular-nums opacity-70">{counts.all}</span>
          </button>

          <div className="my-1 border-t border-border/70" />

          {CATALOG_COLLECTIONS.map((col) => {
            const active = activeCollection === col.id
            const count = counts[col.id]
            return (
              <button
                key={col.id}
                type="button"
                role="menuitemradio"
                data-collection-chip={col.id}
                aria-checked={active}
                onClick={() => {
                  onSelectCollection(active ? undefined : col.id)
                  setOpen(false)
                }}
                className={`flex min-h-9 w-full cursor-pointer items-center justify-between rounded-xl px-3 text-left text-xs transition-colors ${
                  active
                    ? 'bg-primary/12 font-semibold text-primary'
                    : 'font-medium text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                }`}
              >
                <span className="truncate">{m.collections[col.id]}</span>
                <span className="font-mono text-[11px] tabular-nums opacity-70">{count}</span>
              </button>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}
