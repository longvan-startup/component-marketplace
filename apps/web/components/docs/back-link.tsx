'use client'

import { IconChevronLeft } from '@marketplace/web-kit/ui/icons'
import Link from 'next/link'
import type { MouseEvent } from 'react'
import { useMessages } from '../../i18n/client'
import { type HistoryEntry, previousPageKey } from './previous-page'

interface BrowserNavigation {
  currentEntry: { index: number } | null
  entries: () => HistoryEntry[]
  traverseTo: (key: string) => unknown
}

/**
 * Returns to the page the visitor came from. Opened from a shared link there is
 * no page of this site to return to, so it is a plain link to the home page.
 * Same for browsers without the Navigation API.
 */
export function BackLink() {
  const m = useMessages().common

  const goBack = (event: MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const history = (window as { navigation?: BrowserNavigation }).navigation
    if (!history?.currentEntry) return
    const key = previousPageKey(history.entries(), history.currentEntry.index)
    if (!key) return
    event.preventDefault()
    history.traverseTo(key)
  }

  return (
    <Link
      href="/"
      onClick={goBack}
      className="-mt-3 flex min-h-11 w-fit items-center gap-1 rounded-full pr-2 text-sm text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
    >
      <IconChevronLeft className="size-4" />
      {m.back}
    </Link>
  )
}
