'use client'

/** One kind of component as a group. The menu stays three rows long however many are
 *  joined; the components themselves are listed here, joined ones first. */
import type { CatalogCategory } from '@marketplace/shared'
import { useState } from 'react'
import type { CatalogItem } from '../../../features/catalog/catalog-source'
import { useMessages } from '../../../i18n/client'
import { CatalogStage } from '../../catalog/gallery/catalog-stage'
import { COLUMN, GUTTER } from '../hub/community-topbar'
import { SearchBox } from '../hub/feed-toolbar'
import { JoinButton } from './join-button'

/** Give it a `key` per kind: the order is set when the kind opens, so a row does not jump
 *  away from the finger that just joined it. */
export function KindPane({
  kind,
  items,
  isJoined,
  onToggleJoin,
  onOpenComponent,
}: {
  kind: CatalogCategory
  items: readonly CatalogItem[]
  isJoined: (slug: string) => boolean
  onToggleJoin: (slug: string) => void
  onOpenComponent: (slug: string) => void
}) {
  const hub = useMessages().community.hub
  const [query, setQuery] = useState('')
  const [ordered] = useState(() =>
    items
      .filter((item) => item.category === kind)
      .sort((a, b) => Number(isJoined(b.slug)) - Number(isJoined(a.slug))),
  )
  const needle = query.trim().toLowerCase()
  const visible = ordered.filter((item) =>
    [item.name, item.slug, item.summary].some((text) => text.toLowerCase().includes(needle)),
  )

  return (
    <div className={`min-h-0 flex-1 overflow-y-auto ${GUTTER}`}>
      <div className={`${COLUMN} flex flex-col pb-10 pt-3`}>
        <div className="flex pb-2">
          <SearchBox value={query} label={hub.searchComponents} onChange={setQuery} />
        </div>
        {visible.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">{hub.noComponents}</p>
        ) : (
          <ul className="grid gap-x-6 gap-y-4 pt-3 sm:grid-cols-2">
            {visible.map((item) => (
              <li key={item.slug} className="group relative flex items-center gap-3.5">
                <span className="relative block h-[70px] w-28 shrink-0 overflow-hidden rounded-lg bg-zinc-950">
                  {/* closer than on a card: at this size the empty edge hides what it is */}
                  <span className="absolute inset-0 block scale-140">
                    <CatalogStage item={item} inset="flush" animate={false} />
                  </span>
                </span>
                <span className="flex min-w-0 flex-1 flex-col items-start">
                  {/* the button covers the whole row, so the picture opens the group too */}
                  <button
                    type="button"
                    onClick={() => onOpenComponent(item.slug)}
                    className="flex max-w-full cursor-pointer items-center gap-2 text-left text-sm font-medium text-foreground transition-colors after:absolute after:inset-0 after:rounded-lg group-hover:text-primary focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring"
                  >
                    <span className="truncate">{item.name}</span>
                    {item.accessTier === 'pro' ? (
                      <span className="text-xs text-primary">Pro</span>
                    ) : null}
                  </button>
                  <JoinButton
                    plain
                    joined={isJoined(item.slug)}
                    onToggle={() => onToggleJoin(item.slug)}
                  />
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
