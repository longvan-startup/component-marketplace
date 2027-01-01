'use client'

/** The component a post is about: its picture once chosen, a searchable list before that. */
import { useState } from 'react'
import type { CatalogItem } from '../../../features/catalog/catalog-source'
import { useMessages } from '../../../i18n/client'
import { CatalogStage } from '../../catalog/gallery/catalog-stage'
import { CloseIcon } from '../hub/community-icons'
import { SearchBox } from '../hub/feed-toolbar'

export function AttachedComponent({ item, onRemove }: { item: CatalogItem; onRemove: () => void }) {
  const m = useMessages().community
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border p-2">
      <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-md bg-zinc-950">
        <CatalogStage item={item} inset="flush" animate={false} />
      </div>
      <p className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">{item.name}</p>
      <button
        type="button"
        onClick={onRemove}
        aria-label={m.composer.detach(item.name)}
        className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <CloseIcon size={15} />
      </button>
    </div>
  )
}

export function ComponentList({
  items,
  onPick,
}: {
  items: readonly CatalogItem[]
  onPick: (slug: string) => void
}) {
  const hub = useMessages().community.hub
  const [query, setQuery] = useState('')
  const needle = query.trim().toLowerCase()
  const matches = items.filter(
    (item) => item.name.toLowerCase().includes(needle) || item.slug.includes(needle),
  )
  return (
    <div className="flex flex-col gap-2">
      <div className="flex">
        <SearchBox value={query} label={hub.searchComponents} onChange={setQuery} />
      </div>
      {matches.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">{hub.noComponents}</p>
      ) : (
        <ul className="grid max-h-52 grid-cols-1 gap-x-2 overflow-y-auto sm:grid-cols-2">
          {matches.map((item) => (
            <li key={item.slug} className="min-w-0">
              <button
                type="button"
                onClick={() => onPick(item.slug)}
                className="min-h-10 w-full cursor-pointer truncate rounded-lg px-3 text-left text-sm text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
              >
                {item.name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
