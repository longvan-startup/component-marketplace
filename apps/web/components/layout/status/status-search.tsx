'use client'

import { IconSearch } from '@marketplace/web-kit/ui/icons'
/**
 * The search bar of the 404 page. It looks like a field but opens the site's
 * Search popup, the same one Ctrl K and / open, so the page searches exactly as
 * the rest of the site does.
 */
import { useRef } from 'react'
import { useMessages } from '../../../i18n/client'
import { useNavSearch } from '../search/search-context'

export function StatusSearch() {
  const triggerRef = useRef<HTMLButtonElement>(null)
  const { open, openSearch } = useNavSearch()
  const m = useMessages()

  return (
    <button
      ref={triggerRef}
      type="button"
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-keyshortcuts="Control+K Meta+K /"
      onClick={() => openSearch({ originRef: triggerRef })}
      className="flex h-12 w-full items-center gap-2 rounded-badge border border-border bg-card px-3.5 text-muted-foreground hover:border-primary/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <IconSearch className="shrink-0" />
      <span className="min-w-0 flex-1 truncate text-left">{m.common.searchHint}</span>
      <kbd className="shrink-0 rounded-md border border-border bg-muted px-1.5 py-0.5 font-sans text-xs font-medium">
        {m.layout.search.shortcutHint}
      </kbd>
    </button>
  )
}
