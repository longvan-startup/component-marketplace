'use client'

/**
 * Search modal popup built on native <dialog>. Supports instant keyword and
 * first-letter search with category filters and arrow-key navigation.
 */
import type { CatalogCategory } from '@marketplace/shared'
import { IconButton } from '@marketplace/web-kit/ui/icon-button'
import { IconClose, IconSearch } from '@marketplace/web-kit/ui/icons'
import { useRouter } from 'next/navigation'
import { type RefObject, useId, useMemo, useRef, useState } from 'react'
import { searchCatalogItems } from '../../../features/catalog/catalog-search'
import type { CatalogItem } from '../../../features/catalog/catalog-source'
import { useMessages } from '../../../i18n/client'
import { SearchCategoryBar, SearchFooterBar } from './search-dialog-bars'
import { SearchResults } from './search-results'
import { useSearchDialogLifecycle } from './use-search-dialog'

export function SearchDialog({
  items,
  loading,
  unavailable,
  animateEntrance,
  originRef,
  onRetry,
  onSelectItem,
  onClose,
}: {
  items: CatalogItem[]
  loading: boolean
  unavailable: boolean
  animateEntrance: boolean
  originRef: RefObject<HTMLElement | null>
  onRetry: () => void
  onSelectItem: (item: CatalogItem) => void
  onClose: () => void
}) {
  const router = useRouter()
  const m = useMessages()
  const s = m.layout.search
  const titleId = useId()
  const inputId = useId()

  const dialogRef = useRef<HTMLDialogElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listWrapRef = useRef<HTMLDivElement>(null)

  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<CatalogCategory | undefined>(undefined)
  const [activeIndex, setActiveIndex] = useState(0)

  const requestClose = useSearchDialogLifecycle({
    dialogRef,
    panelRef,
    inputRef,
    originRef,
    animateEntrance,
    onClose,
  })

  const filtered = useMemo(() => {
    const base = category ? items.filter((item) => item.category === category) : items
    return searchCatalogItems(base, query, m.catalog.categories)
  }, [items, category, query, m.catalog.categories])

  const scrollActiveIntoView = (nextIndex: number) => {
    const target = listWrapRef.current?.querySelector<HTMLElement>(
      `[data-search-index="${nextIndex}"]`,
    )
    target?.scrollIntoView({ block: 'nearest' })
  }

  const navigateToCatalog = () => {
    const params = new URLSearchParams()
    if (query.trim()) params.set('q', query.trim())
    if (category) params.set('category', category)
    const search = params.toString()
    onClose()
    router.push(search ? `/components?${search}` : '/components')
  }

  const onInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (filtered.length === 0) return
      event.preventDefault()
      const delta = event.key === 'ArrowDown' ? 1 : -1
      const next = (activeIndex + delta + filtered.length) % filtered.length
      setActiveIndex(next)
      scrollActiveIntoView(next)
      return
    }
    if (event.key === 'Enter') {
      event.preventDefault()
      const picked = filtered[activeIndex]
      if (picked && !event.shiftKey) onSelectItem(picked)
      else navigateToCatalog()
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="m-auto mt-[max(1rem,10dvh)] max-h-[min(640px,82dvh)] w-[min(640px,calc(100vw-24px))] overflow-visible bg-transparent p-0 text-foreground backdrop:bg-stage/70"
    >
      <div
        ref={panelRef}
        className="relative mx-auto flex max-h-[min(640px,82dvh)] w-full flex-col overflow-hidden rounded-3xl border border-primary/40 bg-card shadow-[0_24px_64px_rgba(0,0,0,0.45),0_0_0_1px_color-mix(in_srgb,var(--color-violet-500)_22%,transparent)]"
      >
        <h1 id={titleId} className="sr-only">
          {s.dialogTitle}
        </h1>

        <div
          data-search-pill-icon
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 flex h-16 items-center justify-center opacity-0"
        >
          <IconSearch className="size-5 text-primary" />
        </div>

        <div
          data-search-header
          className="flex min-w-0 items-center gap-2 border-b border-border px-4 py-2.5"
        >
          <IconSearch className="shrink-0 text-muted-foreground" />
          <label htmlFor={inputId} className="sr-only">
            {m.layout.searchComponents}
          </label>
          <input
            id={inputId}
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setActiveIndex(0)
            }}
            onKeyDown={onInputKeyDown}
            placeholder={s.inputPlaceholder}
            autoComplete="off"
            spellCheck={false}
            className="h-11 min-w-0 flex-1 bg-transparent text-base text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setActiveIndex(0)
                inputRef.current?.focus()
              }}
              className="inline-flex min-h-11 shrink-0 items-center rounded-badge border border-border px-3 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {s.clear}
            </button>
          ) : null}
          <IconButton label={m.layout.closeSearch} onClick={requestClose}>
            <IconClose />
          </IconButton>
        </div>

        <div data-search-body className="flex min-h-0 flex-1 flex-col">
          <SearchCategoryBar
            category={category}
            resultCount={filtered.length}
            onSelectCategory={(cat) => {
              setCategory(cat)
              setActiveIndex(0)
            }}
          />

          <div ref={listWrapRef} className="min-h-0 flex-1 overflow-y-auto">
            <SearchResults
              items={filtered}
              query={query}
              activeIndex={activeIndex}
              loading={loading}
              unavailable={unavailable}
              onRetry={onRetry}
              onHoverIndex={setActiveIndex}
              onSelect={onSelectItem}
              onViewAll={navigateToCatalog}
            />
          </div>

          <SearchFooterBar query={query} onViewAll={navigateToCatalog} />
        </div>
      </div>
    </dialog>
  )
}
